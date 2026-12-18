// TabCopy native messaging host. Only transaction metadata crosses the local broker.
package main

import (
	"bufio"
	"crypto/rand"
	"crypto/subtle"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"path/filepath"
	"regexp"
	"time"
)

const maxFrame = 8192
const ttl = 10 * time.Minute

var uuidRE = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
var hashRE = regexp.MustCompile(`^[0-9a-f]{64}$`)
var originRE = regexp.MustCompile(`^chrome-extension://[a-p]{32}/$`)

type Message struct {
	Op      string `json:"op"`
	ID      string `json:"id,omitempty"`
	Digest  string `json:"digest,omitempty"`
	Count   int    `json:"count,omitempty"`
	Expires int64  `json:"expires,omitempty"`
	Token   string `json:"token,omitempty"`
	Port    int    `json:"port,omitempty"`
	OK      bool   `json:"ok,omitempty"`
	Status  string `json:"status,omitempty"`
}

func valid(m Message, now time.Time) bool {
	return uuidRE.MatchString(m.ID) && hashRE.MatchString(m.Digest) && m.Count >= 1 && m.Count <= 500 && m.Expires > now.UnixMilli() && m.Expires <= now.Add(ttl).UnixMilli()
}
func equal(a, b Message) bool {
	return a.ID == b.ID && a.Digest == b.Digest && a.Count == b.Count && a.Expires == b.Expires
}
func readFrame(r io.Reader) (Message, error) {
	var m Message
	var n uint32
	if e := binary.Read(r, binary.LittleEndian, &n); e != nil {
		return m, e
	}
	if n == 0 || n > maxFrame {
		return m, errors.New("frame length")
	}
	b := make([]byte, n)
	if _, e := io.ReadFull(r, b); e != nil {
		return m, e
	}
	e := json.Unmarshal(b, &m)
	return m, e
}
func writeFrame(w io.Writer, m Message) error {
	b, e := json.Marshal(m)
	if e != nil {
		return e
	}
	if e = binary.Write(w, binary.LittleEndian, uint32(len(b))); e != nil {
		return e
	}
	_, e = w.Write(b)
	return e
}
func failure(status string) Message { return Message{Op: "result", Status: status} }
func pathFor(dir, id string) string { return filepath.Join(dir, id+".json") }
func readRecord(dir, id string) (Message, error) {
	var m Message
	f, e := os.Open(pathFor(dir, id))
	if e != nil {
		return m, e
	}
	defer f.Close()
	b, e := io.ReadAll(io.LimitReader(f, maxFrame+1))
	if e != nil || len(b) > maxFrame {
		return m, errors.New("record size")
	}
	e = json.Unmarshal(b, &m)
	return m, e
}
func register(dir string, m Message) (net.Listener, Message, error) {
	var b [32]byte
	if _, e := rand.Read(b[:]); e != nil {
		return nil, m, e
	}
	l, e := net.Listen("tcp4", "127.0.0.1:0")
	if e != nil {
		return nil, m, e
	}
	m.Token = hex.EncodeToString(b[:])
	m.Port = l.Addr().(*net.TCPAddr).Port
	m.Op = "record"
	f, e := os.OpenFile(pathFor(dir, m.ID), os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if e != nil {
		l.Close()
		return nil, m, e
	}
	e = json.NewEncoder(f).Encode(m)
	ce := f.Close()
	if e != nil || ce != nil {
		os.Remove(pathFor(dir, m.ID))
		l.Close()
		return nil, m, errors.New("record write")
	}
	return l, m, nil
}
func authorized(record, request Message) bool {
	return request.Op == "commit" && valid(request, time.Now()) && equal(record, request) && len(request.Token) == 64 && subtle.ConstantTimeCompare([]byte(record.Token), []byte(request.Token)) == 1
}

type incoming struct {
	m Message
	e error
}

func source(r io.Reader, w io.Writer, dir string, m Message) {
	l, record, e := register(dir, m)
	if e != nil {
		writeFrame(w, failure("registration_failed"))
		return
	}
	defer l.Close()
	defer os.Remove(pathFor(dir, m.ID))
	if writeFrame(w, Message{Op: "ready", ID: m.ID, OK: true}) != nil {
		return
	}
	input := make(chan incoming, 1)
	go func() { v, e := readFrame(r); input <- incoming{v, e} }()
	accepted := make(chan net.Conn, 1)
	go func() { c, _ := l.Accept(); accepted <- c }()
	timer := time.NewTimer(time.Until(time.UnixMilli(m.Expires)))
	defer timer.Stop()
	var c net.Conn
	select {
	case <-input:
		return
	case <-timer.C:
		return
	case c = <-accepted:
	}
	if c == nil {
		return
	}
	defer c.Close()
	l.Close()
	c.SetDeadline(time.Now().Add(20 * time.Second))
	req, e := readFrame(c)
	if e != nil || !authorized(record, req) {
		writeFrame(c, failure("rejected"))
		return
	}
	// No clipboard content or token is accepted as a close instruction by the extension.
	if writeFrame(w, Message{Op: "commit", ID: m.ID, Digest: m.Digest, Count: m.Count, Expires: m.Expires}) != nil {
		writeFrame(c, failure("source_disconnected"))
		return
	}
	select {
	case result := <-input:
		if result.e != nil || result.m.Op != "result" || result.m.ID != m.ID {
			writeFrame(c, failure("source_uncertain"))
			return
		}
		writeFrame(c, Message{Op: "result", ID: m.ID, OK: result.m.OK, Status: result.m.Status})
	case <-timer.C:
		writeFrame(c, failure("source_uncertain"))
	case <-time.After(18 * time.Second):
		writeFrame(c, failure("source_uncertain"))
	}
}
func destination(dir string, m Message) Message {
	record, e := readRecord(dir, m.ID)
	if e != nil || !valid(record, time.Now()) || !equal(record, m) || !hashRE.MatchString(record.Token) || record.Port < 1 || record.Port > 65535 {
		return failure("source_unavailable")
	}
	c, e := net.DialTimeout("tcp4", fmt.Sprintf("127.0.0.1:%d", record.Port), 2*time.Second)
	if e != nil {
		return failure("source_unavailable")
	}
	defer c.Close()
	c.SetDeadline(time.Now().Add(22 * time.Second))
	m.Token = record.Token
	if writeFrame(c, m) != nil {
		return failure("source_uncertain")
	}
	res, e := readFrame(c)
	if e != nil || res.Op != "result" || (res.ID != "" && res.ID != m.ID) {
		return failure("source_uncertain")
	}
	return res
}
func cleanup(dir string) {
	entries, _ := os.ReadDir(dir)
	for _, v := range entries {
		if v.IsDir() || filepath.Ext(v.Name()) != ".json" {
			continue
		}
		id := v.Name()[:len(v.Name())-5]
		if !uuidRE.MatchString(id) {
			continue
		}
		info, e := v.Info()
		if e == nil && time.Since(info.ModTime()) > 2*ttl {
			os.Remove(filepath.Join(dir, v.Name()))
		}
	}
}
func run(r io.Reader, w io.Writer, dir string) {
	m, e := readFrame(r)
	if e != nil {
		return
	}
	if m.Op == "ping" {
		writeFrame(w, Message{Op: "pong", OK: true})
		return
	}
	if !valid(m, time.Now()) {
		writeFrame(w, failure("invalid"))
		return
	}
	if e = os.MkdirAll(dir, 0700); e != nil {
		writeFrame(w, failure("storage_failed"))
		return
	}
	switch m.Op {
	case "register":
		cleanup(dir)
		source(r, w, dir, m)
	case "commit":
		writeFrame(w, destination(dir, m))
	default:
		writeFrame(w, failure("invalid"))
	}
}
func main() {
	if len(os.Args) < 2 || !originRE.MatchString(os.Args[1]) {
		return
	}
	base, e := os.UserConfigDir()
	if e != nil {
		return
	}
	if v := os.Getenv("LOCALAPPDATA"); v != "" {
		base = v
	}
	run(bufio.NewReader(os.Stdin), os.Stdout, filepath.Join(base, "TabCopy", "broker-v1"))
}

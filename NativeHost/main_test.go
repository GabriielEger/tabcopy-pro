package main

import (
	"bytes"
	"encoding/binary"
	"io"
	"net"
	"os"
	"testing"
	"time"
)

func example() Message {
	return Message{Op: "register", ID: "12345678-1234-4234-8234-123456789abc", Digest: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", Count: 3, Expires: time.Now().Add(time.Minute).UnixMilli()}
}
func startSource(t *testing.T, dir string, m Message) (io.WriteCloser, io.ReadCloser, <-chan struct{}) {
	t.Helper()
	inR, inW := io.Pipe()
	outR, outW := io.Pipe()
	done := make(chan struct{})
	go func() { defer close(done); defer inR.Close(); defer outW.Close(); run(inR, outW, dir) }()
	t.Cleanup(func() {
		inW.Close()
		outR.Close()
		select {
		case <-done:
		case <-time.After(time.Second):
			t.Error("source leaked")
		}
	})
	if e := writeFrame(inW, m); e != nil {
		t.Fatal(e)
	}
	ready, e := readFrame(outR)
	if e != nil || ready.Op != "ready" || !ready.OK {
		t.Fatalf("ready %+v %v", ready, e)
	}
	return inW, outR, done
}
func TestFrame(t *testing.T) {
	m := example()
	var b bytes.Buffer
	if e := writeFrame(&b, m); e != nil {
		t.Fatal(e)
	}
	got, e := readFrame(&b)
	if e != nil || !equal(got, m) {
		t.Fatal(got, e)
	}
	for _, n := range []uint32{0, maxFrame + 1} {
		b.Reset()
		binary.Write(&b, binary.LittleEndian, n)
		if _, e := readFrame(&b); e == nil {
			t.Fatal("bad frame accepted")
		}
	}
	b.Reset()
	binary.Write(&b, binary.LittleEndian, uint32(10))
	b.WriteString("{}")
	if _, e := readFrame(&b); e == nil {
		t.Fatal("truncated frame accepted")
	}
}
func TestValidation(t *testing.T) {
	m := example()
	if !valid(m, time.Now()) {
		t.Fatal("valid")
	}
	for _, p := range []Message{{ID: "../x", Digest: m.Digest, Count: 3, Expires: m.Expires}, {ID: m.ID, Digest: "x", Count: 3, Expires: m.Expires}, {ID: m.ID, Digest: m.Digest, Count: 501, Expires: m.Expires}, {ID: m.ID, Digest: m.Digest, Count: 3, Expires: time.Now().Add(-time.Second).UnixMilli()}} {
		if valid(p, time.Now()) {
			t.Fatal("invalid accepted")
		}
	}
}
func TestRealLoopbackCommitOnce(t *testing.T) {
	dir := t.TempDir()
	m := example()
	in, out, done := startSource(t, dir, m)
	m.Op = "commit"
	result := make(chan Message, 1)
	go func() { result <- destination(dir, m) }()
	p, e := readFrame(out)
	if e != nil || p.Op != "commit" || !equal(p, m) || p.Token != "" {
		t.Fatal(p, e)
	}
	if e = writeFrame(in, Message{Op: "result", ID: m.ID, OK: true, Status: "closed"}); e != nil {
		t.Fatal(e)
	}
	r := <-result
	if !r.OK || r.Status != "closed" {
		t.Fatal(r)
	}
	<-done
	if _, e = os.Stat(pathFor(dir, m.ID)); !os.IsNotExist(e) {
		t.Fatal("record retained")
	}
	if r = destination(dir, m); r.OK || r.Status != "source_unavailable" {
		t.Fatal("replay", r)
	}
}
func TestWrongProofAndToken(t *testing.T) {
	dir := t.TempDir()
	m := example()
	_, out, done := startSource(t, dir, m)
	wrong := m
	wrong.Op = "commit"
	wrong.Count = 4
	if r := destination(dir, wrong); r.OK || r.Status != "source_unavailable" {
		t.Fatal(r)
	}
	record, e := readRecord(dir, m.ID)
	if e != nil {
		t.Fatal(e)
	}
	c, e := net.Dial("tcp4", net.JoinHostPort("127.0.0.1", itoa(record.Port)))
	if e != nil {
		t.Fatal(e)
	}
	defer c.Close()
	m.Op = "commit"
	m.Token = string(make([]byte, 64))
	writeFrame(c, m)
	r, e := readFrame(c)
	if e != nil || r.OK || r.Status != "rejected" {
		t.Fatal(r, e)
	}
	if _, e = readFrame(out); e == nil {
		t.Fatal("source got unauthorized commit")
	}
	<-done
}
func itoa(n int) string {
	const digits = "0123456789"
	if n == 0 {
		return "0"
	}
	s := ""
	for n > 0 {
		s = string(digits[n%10]) + s
		n /= 10
	}
	return s
}
func TestDisconnectAndMissing(t *testing.T) {
	dir := t.TempDir()
	m := example()
	in, _, done := startSource(t, dir, m)
	in.Close()
	<-done
	m.Op = "commit"
	if r := destination(dir, m); r.OK || r.Status != "source_unavailable" {
		t.Fatal(r)
	}
}
func TestSourceRefusal(t *testing.T) {
	dir := t.TempDir()
	m := example()
	in, out, done := startSource(t, dir, m)
	m.Op = "commit"
	ch := make(chan Message, 1)
	go func() { ch <- destination(dir, m) }()
	if _, e := readFrame(out); e != nil {
		t.Fatal(e)
	}
	writeFrame(in, Message{Op: "result", ID: m.ID, Status: "source_refused"})
	r := <-ch
	if r.OK || r.Status != "source_refused" {
		t.Fatal(r)
	}
	<-done
}
func TestDuplicateRegister(t *testing.T) {
	dir := t.TempDir()
	m := example()
	l, _, e := register(dir, m)
	if e != nil {
		t.Fatal(e)
	}
	defer l.Close()
	l2, _, e := register(dir, m)
	if e == nil {
		l2.Close()
		t.Fatal("duplicate accepted")
	}
}
func TestPing(t *testing.T) {
	var in, out bytes.Buffer
	writeFrame(&in, Message{Op: "ping"})
	run(&in, &out, t.TempDir())
	m, e := readFrame(&out)
	if e != nil || m.Op != "pong" || !m.OK {
		t.Fatal(m, e)
	}
}

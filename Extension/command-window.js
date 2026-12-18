// A command may arrive without the optional Tab argument. Never guess a
// destination if no normal browser window is focused in this profile.
export async function commandWindow(tab, windows) {
  if (Number.isInteger(tab?.windowId) && tab.windowId >= 0) return tab.windowId;
  const win = await windows.getLastFocused({windowTypes:['normal']});
  if (!win?.focused || win.type !== 'normal' || !Number.isInteger(win.id) || win.id < 0)
    throw Error('Nenhuma janela normal do perfil está ativa.');
  return win.id;
}

/** Adresteki #kimlik kapalı bir gruba aitse grubu açar; aynı sayfadaki çiplere basınca da çalışır. */
export function adresGrubunuAc() {
  const ac = () => {
    const hedef = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const grup = hedef && hedef.closest('details');
    if (!grup || grup.open) return;
    grup.open = true;
    hedef.scrollIntoView();
  };
  addEventListener('hashchange', ac);
  ac();
}

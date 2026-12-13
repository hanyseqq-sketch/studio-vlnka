import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useI18n } from "../lib/i18n";

export default function Header(){
  const {lang,setLang}=useI18n();const en=lang==="en";const [open,setOpen]=useState(false);
  const links=[{href:"/#services",text:en?"Services":"Služby"},{href:"/#team",text:en?"Our team":"Náš tým"},{href:"/gallery",text:en?"Inspiration":"Inspirace"},{href:"/contact",text:en?"Contact":"Kontakt"}];
  return <header className="site-header salon-header"><div className="container header-inner"><Link to="/" className="brand salon-brand"><span className="brand-mark">v.</span><span><span className="brand-name">studio vlnka</span><span className="brand-sub">{en?"HAIR · BRNO":"VLASY · BRNO"}</span></span></Link><nav className="nav-main" aria-label={en?"Main navigation":"Hlavní navigace"}>{links.map(link=><Link key={link.href} to={link.href}>{link.text}</Link>)}</nav><div className="header-actions"><div className="switcher"><button type="button" aria-pressed={!en} onClick={()=>setLang("cs")}>CS</button><button type="button" aria-pressed={en} onClick={()=>setLang("en")}>EN</button></div><Link to="/booking" className="btn btn-olive btn-sm desk-only">{en?"Book now":"Objednat se"}</Link><button className="menu-toggle" type="button" aria-expanded={open} aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<Menu size={20}/>}</button></div></div>{open&&<div className="mobile-nav is-open"><div className="mobile-nav-inner">{links.map(link=><Link key={link.href} to={link.href} onClick={()=>setOpen(false)}>{link.text}</Link>)}<Link to="/booking" className="btn btn-olive" onClick={()=>setOpen(false)}>{en?"Book now":"Objednat se"}</Link></div></div>}</header>
}

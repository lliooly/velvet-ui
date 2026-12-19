"use client"

import {useEffect,useRef,useState,type CSSProperties} from "react"
import Link from "next/link"
import { Check, Copy, ArrowUpRight, Lock, Unlock, Maximize, Minimize, Monitor, Tablet, Smartphone, Moon, Sun, Shuffle, Undo2, Redo2, RotateCcw, SlidersHorizontal, X } from "lucide-react"
import {fields, labels, presets, title, color, shuffle, decode, encode, presetKey, fontFamily, variables} from "../../../packages/cli/design.mjs"
import base from "../../../public/presets/velvet.json"
import { Scenes } from "./scenes"

export type Design = typeof presets.velvet
type Field = keyof Design
const keys = Object.keys(fields) as Field[]
const scenes = ["Components","Dashboard","Authentication","Settings","AI Chat"]
const devices = [Monitor,Tablet,Smartphone]
const sizes = ["100%","768px","390px"]
const runners = {pnpm:"pnpm dlx",npm:"npx",yarn:"yarn dlx",bun:"bunx"}
const templates = {next:"Next.js",vite:"Vite",astro:"Astro",start:"TanStack Start","react-router":"React Router"}

function Install({code, close}:{code:string;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [fresh,setFresh]=useState(true)
 const [name,setName]=useState("my-app")
 const [manager,setManager]=useState<keyof typeof runners>("pnpm")
 const [framework,setFramework]=useState("next")
 const [mono,setMono]=useState(false)
 const [copied,setCopied]=useState("")
 const valid=!fresh || /^[a-z0-9][a-z0-9._-]{0,127}$/.test(name)
 const command=valid ? `${runners[manager]} velvet-cli@latest init --preset ${code}${fresh?` --template ${framework} --name ${name}${mono?" --monorepo":""}`:""}` : ""
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog aria-labelledby="install-label" ref={ref} className="vc-install" onClose={close}>
 <div className="vc-row"><h2 id="install-label">Create project</h2><button aria-label="Close" onClick={close}><X/></button></div>
 <div className="vc-tabs">{["New project","Existing project"].map((s,i)=><button key={s} aria-pressed={fresh===(i===0)} onClick={()=>setFresh(!i)}>{s}</button>)}</div>
 {fresh && <><label>Project name<input value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>Framework<select value={framework} onChange={e=>setFramework(e.target.value)}>{Object.entries(templates).map(([id,text])=><option key={id} value={id}>{text}</option>)}</select></label>
 <label className="vc-row">Monorepo<input type="checkbox" checked={mono} onChange={e=>setMono(e.target.checked)}/></label></>}
 <label>Package manager<select value={manager} onChange={e=>setManager(e.target.value as keyof typeof runners)}>{Object.keys(runners).map(r=><option key={r}>{r}</option>)}</select></label>
 <p>{fresh?"Run from the parent directory.":"Run inside the target app directory."}</p>
 <code>{command||"Use a lowercase project name without spaces or slashes."}</code>
 <button className="vc-cta" disabled={!valid} onClick={async()=>{try{await navigator.clipboard.writeText(command);setCopied(command)}catch{setCopied("manual")}}}>{copied===command&&valid?<Check/>:<Copy/>}{copied==="manual"?"Select and copy the command above":copied===command&&valid?"Copied":"Copy command"}</button>
 </dialog>
}

function CustomColor({value,onChange}:{value:string;onChange:(theme:string)=>void}){
 const [draft,setDraft]=useState<string|null>(null)
 const [invalid,setInvalid]=useState(false)
 function edit(input:string){
  setDraft(input)
  try{const theme=decode(encode({...presets.velvet,theme:input.trim()})).theme
    if(!theme.startsWith("#")&&!theme.startsWith("oklch"))throw Error()
    setInvalid(false);onChange(theme)
  }catch{setInvalid(true)}
 }
 return <><div className="vc-color"><input aria-label="Pick a color" type="color" value={value.startsWith("#")?value:"#805ad5"} onChange={e=>edit(e.target.value)}/><input aria-label="HEX or OKLCH" value={draft??value} onBlur={()=>{if(!invalid)setDraft(null)}} aria-invalid={invalid} onChange={e=>edit(e.target.value)}/></div>{invalid&&<small>Use #805ad5 or oklch(0.6 0.2 270).</small>}</>
}

export function Studio(){
 const [history,setHistory]=useState<{items:Design[];index:number}>({items:[presets.velvet],index:0})
 const design=history.items[history.index]
 const [locks,setLocks]=useState<Field[]>([])
 const [scene,setScene]=useState(0)
 const [device,setDevice]=useState(0)
 const [dark,setDark]=useState(false)
 const [full,setFull]=useState(false)
 const [drawer,setDrawer]=useState(false)
 const [install,setInstall]=useState(false)
 const code=presetKey(design)
 const custom=!fields.theme.includes(design.theme)
 function commit(next:Design){
  if(encode(next)===encode(design))return
  const items=[...history.items.slice(0,history.index+1),next].slice(-100)
  setHistory({items,index:items.length-1})
 }
 function change(key:Field,value:string){commit({...design,[key]:value})}
 useEffect(()=>{
 const esc=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!install){setDrawer(false);setFull(false)}}
 window.addEventListener("keydown",esc);return ()=>window.removeEventListener("keydown",esc)
 },[install])
 const tokens=variables(design,{...base.cssVars.light,...(dark?base.cssVars.dark:{})},dark)
 const style={...Object.fromEntries(Object.entries(tokens).map(([k,v])=>["--"+k,v])),
   "--radius":Number(design.radius)/16+"rem","--font-sans":fontFamily(design.sans),"--font-mono":fontFamily(design.mono,true),"--font-heading":fontFamily(design.heading),
   width:sizes[device],colorScheme:dark?"dark":"light"} as CSSProperties
 return <main className="vc" data-full={full}>
 <header><div className="vc-group"><Link href="/" aria-label="Velvet home"><span className="vc-logo"/> Velvet</Link><span className="vc-slash">/</span>Create</div>
 <div className="vc-group"><button title="Undo" disabled={!history.index} onClick={()=>setHistory({...history,index:history.index-1})}><Undo2/></button>
 <button title="Redo" disabled={history.index===history.items.length-1} onClick={()=>setHistory({...history,index:history.index+1})}><Redo2/></button>
 <button title="Shuffle" onClick={()=>commit(shuffle(design,locks))}><Shuffle/><span>Shuffle</span></button>
 <button className="vc-cta" onClick={()=>setInstall(true)}>Create project <ArrowUpRight/></button></div></header>
 {drawer&&<button className="vc-scrim" aria-label="Close panel" onClick={()=>setDrawer(false)}/>}
 <aside data-open={drawer}>
 <div className="vc-row"><strong>Design</strong><button title="Reset" onClick={()=>{commit(presets.velvet);setLocks([])}}><RotateCcw/> Reset</button><button className="vc-mobile" title="Close" onClick={()=>setDrawer(false)}><X/></button></div>
 <div className="vc-presets">{Object.entries(presets).map(([id,p])=><button key={id} aria-pressed={code===id} onClick={()=>commit(p)}><i style={{background:color(p.theme)}}/>{title(id)}</button>)}</div>
 {keys.map(key=><div key={key} className="vc-control">
 <div className="vc-row"><label htmlFor={"vc-"+key}>{labels[key]}</label>
 <button aria-pressed={locks.includes(key)} title={(locks.includes(key)?"Unlock ":"Lock ")+labels[key]} onClick={()=>setLocks(locks.includes(key)?locks.filter(l=>l!==key):[...locks,key])}>{locks.includes(key)?<Lock/>:<Unlock/>}</button></div>
 {key==="theme"?<>
 <div className="vc-swatches" id="vc-theme">{fields.theme.map(t=><button title={title(t)} aria-label={title(t)} key={t} aria-pressed={design.theme===t||t==="custom"&&custom} style={{background:t==="custom"?"conic-gradient(#f55,#fc4,#2c9,#59e,#c5d,#f55)":color(t)}} onClick={()=>change(key,t==="custom"?"#805ad5":t)}>{(design.theme===t||t==="custom"&&custom)&&<Check/>}</button>)}</div>
 {custom&&<CustomColor value={design.theme} onChange={v=>change(key,v)}/>}</>:
 <select id={"vc-"+key} value={design[key]} onChange={e=>change(key,e.target.value)}>{fields[key].map(v=><option key={v} value={v}>{v==="custom"?"Keep project font":title(v)}{key==="radius"&&v==="10"?" · Velvet":""}</option>)}</select>}
 </div>)}
 </aside>
 <section className="vc-stage"><div className="vc-tools">
 <button className="vc-mobile" title="Design" onClick={()=>setDrawer(true)}><SlidersHorizontal/></button>
 <nav>{scenes.map((name,i)=><button key={name} aria-pressed={i===scene} onClick={()=>setScene(i)}>{name}</button>)}</nav>
 <div className="vc-group">{devices.map((Icon,i)=><button key={i} title={["Desktop","Tablet","Mobile"][i]} aria-pressed={i===device} onClick={()=>setDevice(i)}><Icon/></button>)}
 <button title="Toggle preview theme" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button>
 <button title={full?"Exit fullscreen":"Fullscreen"} onClick={()=>{setFull(!full);setDrawer(false)}}>{full?<Minimize/>:<Maximize/>}</button></div>
 </div>
 <div className="vc-canvas"><div className={"vc-frame "+(dark?"dark":"light")} style={style}><Scenes scene={scene} library={design.iconLibrary}/></div></div>
 </section>
 {install&&<Install code={code} close={()=>setInstall(false)}/>}
 </main>
}

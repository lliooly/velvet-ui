import {useState} from "react"
import { Zap, ArrowUpRight, Check } from "lucide-react"
import { IconBolt, IconArrowUpRight, IconCheck } from "@tabler/icons-react"
import { LightningIcon, ArrowUpRightIcon, CheckIcon } from "@phosphor-icons/react"
import { RiFlashlightLine, RiArrowRightUpLine, RiCheckLine } from "@remixicon/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { FlashIcon, ArrowUpRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import {Button} from "@/components/ui/button"
import {Switch} from "@/components/ui/switch"
import {Input} from "@/components/ui/input"

function Glyph({library,index=0}:{library:string;index?:number}){
 if(library==="hugeicons")return <HugeiconsIcon size={19} icon={[FlashIcon,ArrowUpRight01Icon,Tick02Icon][index]}/>
 const Icon=({lucide:[Zap,ArrowUpRight,Check],tabler:[IconBolt,IconArrowUpRight,IconCheck],phosphor:[LightningIcon,ArrowUpRightIcon,CheckIcon],remixicon:[RiFlashlightLine,RiArrowRightUpLine,RiCheckLine]}[library]??[Zap])[index]
 return <Icon size={19}/>
}
function Chart(){
 const [weekly,setWeekly]=useState(true)
 const path=weekly?"M0 114 Q18 120 40 93 T80 87 T120 70 T160 74 T200 52 T240 44 T280 25 T320 14":"M0 99 Q24 115 40 83 T80 76 T120 84 T160 52 T200 64 T240 53 T280 44 T320 22"
 return <article><div className="vc-row"><span>Active users</span><button className="vc-period" onClick={()=>setWeekly(!weekly)}>{weekly?"7 days":"30 days"} ↻</button></div>
 <h2>{weekly?"2,848":"11,256"} <small>↗ {weekly?"18.6":"24.3"}%</small></h2>
 <svg className="vc-chart" viewBox="0 -28 320 172" preserveAspectRatio="none" aria-label="Active users over time" role="img">
 <defs><linearGradient id="vc-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".24"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
 {[30,70,110].map(y=><path key={y} d={`M0 ${y}h320`} stroke="var(--border)" strokeDasharray="3 4"/>)}
 <path d={path+"V144H0Z"} fill="url(#vc-chart-fill)"/><path d={path} stroke="currentColor" strokeWidth="2.5" fill="none"/></svg>
 <div className="vc-row"><small>{weekly?"Mon":"Apr 01"}</small><small>{weekly?"Thu":"Apr 15"}</small><small>{weekly?"Sun":"Apr 30"}</small></div></article>
}
function Preferences(){
 return <article><h3>Notifications</h3>{["Product updates","Team activity","Weekly summary"].map((name,i)=><label className="vc-row" key={name}>{name}<Switch aria-label={name} defaultChecked={i!==1}/></label>)}</article>
}
function Form({library,login=false}:{library:string;login?:boolean}){
 const [done,setDone]=useState(false)
 return <article><form onSubmit={e=>{e.preventDefault();setDone(true)}} onChange={()=>setDone(false)}>
 <div className="vc-mark"><Glyph library={library}/></div>
 <h3>{login?"Welcome back":"Invite a teammate"}</h3>
 <p>{login?"Sign in to your workspace.":"Give someone access to your workspace."}</p>
 <label>Email<Input type="email" required placeholder="alex@example.com"/></label>
 {login?<label>Password<Input type="password" autoComplete="off" required placeholder="••••••••"/></label>:<label>Role<select><option>Editor</option><option>Viewer</option><option>Admin</option></select></label>}
 <Button type="submit">{done?"Done":login?"Sign in":"Send invitation"}<Glyph library={library} index={done?2:1}/></Button></form></article>
}
function Team(){
 return <article><h3>Team members</h3>{["Alex Morgan","Lea Chen","Sam Rivers"].map((name,i)=><div className="vc-person" key={name}><b>{name[0]}</b>{name}<small>{["Owner","Editor","Viewer"][i]}</small></div>)}</article>
}
function Chat({library}:{library:string}){
 const [messages,setMessages]=useState(["Summarize this week’s activity."])
 const [text,setText]=useState("")
 return <article><h3><Glyph library={library}/> Workspace assistant</h3>
 {messages.map((m,i)=><div key={i}><div className="vc-bubble">{m}</div><p>{i?"This is a local preview. Your message stays on this page.":"Active users grew 18.6% this week. Team activity peaked on Sunday."}</p></div>)}
 <form onSubmit={e=>{e.preventDefault();if(text.trim()){setMessages([...messages,text]);setText("")}}}><Input aria-label="Message" value={text} onChange={e=>setText(e.target.value)} placeholder="Ask a question…"/><Button type="submit" disabled={!text.trim()}>Send <Glyph library={library} index={1}/></Button></form></article>
}
export function Scenes({scene,library}:{scene:number;library:string}){
 const [progress,setProgress]=useState(62)
 const [saved,setSaved]=useState(false)
 return <div className="vc-demo" key={scene}>
 {scene===0&&<div className="vc-grid"><div><Chart/><Preferences/></div><div><Form library={library}/><article>
 <div className="vc-row"><h3>Storage</h3><code>{progress}%</code></div>
 <input aria-label="Storage" type="range" value={progress} onChange={e=>setProgress(+e.target.value)}/>
 <p>{progress} GB of 100 GB used</p></article></div></div>}
 {scene===1&&<><h2>Overview</h2><div className="vc-grid"><Chart/><Team/></div><article><div className="vc-row"><h3><Glyph library={library}/> Traffic sources</h3><code>Last 7 days</code></div>{["Direct","Referral","Search"].map((name,i)=><div className="vc-row" key={name}>{name}<meter min={0} max={100} value={[52,32,16][i]}/>{[52,32,16][i]}%</div>)}</article></>}
 {scene===2&&<div className="vc-auth"><Form library={library} login/></div>}
 {scene===3&&<><h2>Workspace settings</h2><div className="vc-grid"><article><h3>General</h3><label>Workspace name<Input defaultValue="Studio North" onChange={()=>setSaved(false)}/></label><label>Workspace URL<Input defaultValue="studio-north" onChange={()=>setSaved(false)}/></label></article><Preferences/></div><Button onClick={()=>setSaved(true)}><Glyph library={library} index={saved?2:0}/>{saved?"Saved":"Save changes"}</Button></>}
 {scene===4&&<Chat library={library}/>}
 </div>
}

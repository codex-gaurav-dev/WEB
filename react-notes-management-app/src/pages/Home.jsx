import {useMemo,useState} from "react";
import NoteCard from "../components/NoteCard.jsx";
import NoteForm from "../components/NoteForm.jsx";
export default function Home({notes,addNote,updateNote,deleteNote}){
 const [search,setSearch]=useState("");const [category,setCategory]=useState("All");const [open,setOpen]=useState(false);const [editing,setEditing]=useState(null);
 const visible=useMemo(()=>notes.filter(n=>(category==="All"||n.category===category)&&(`${n.title} ${n.content}`).toLowerCase().includes(search.toLowerCase().trim())).sort((a,b)=>b.updatedAt-a.updatedAt),[notes,search,category]);
 function create(){setEditing(null);setOpen(true)}function edit(note){setEditing(note);setOpen(true)}
 function save(data){editing?updateNote(editing.id,data):addNote(data)}
 function remove(id){const n=notes.find(x=>x.id===id);if(n&&confirm(`Delete "${n.title}"?`))deleteNote(id)}
 return <main className="main"><section className="hero"><div><small>YOUR PERSONAL SPACE</small><h1>Ideas worth <em>keeping.</em></h1><p>Capture thoughts, organize plans, and keep everything in one place.</p></div><button className="primary new" onClick={create}>＋ New note</button></section>
 <section className="stats"><div><b>{notes.length}</b><span>Total notes</span></div><div><b>{notes.filter(n=>n.category==="Work").length}</b><span>Work notes</span></div><div><b>{notes.filter(n=>n.category==="Study").length}</b><span>Study notes</span></div></section>
 <section className="collection"><div className="collection-title"><div><small>YOUR COLLECTION</small><h2>All notes <span>{visible.length}</span></h2></div></div><div className="tools"><input type="search" placeholder="⌕  Search by title or content..." value={search} onChange={e=>setSearch(e.target.value)}/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option><option>Personal</option><option>Work</option><option>Study</option><option>Ideas</option></select></div>
 {visible.length?<div className="grid">{visible.map(n=><NoteCard key={n.id} note={n} onEdit={edit} onDelete={remove}/>)}</div>:<div className="empty"><div>✎</div><h3>{notes.length?"No notes found":"Your page is still blank"}</h3><p>{notes.length?"Try a different search or category.":"Start collecting your ideas. Your first note is just a click away."}</p>{!notes.length&&<button className="primary" onClick={create}>＋ Create your first note</button>}</div>}</section>
 <NoteForm open={open} note={editing} onClose={()=>setOpen(false)} onSave={save}/></main>
}
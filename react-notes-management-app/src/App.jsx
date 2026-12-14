import {useEffect,useState} from "react";
import {Navigate,Route,Routes} from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
const KEY="notenest_notes_v1";
function readNotes(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[]}catch{return []}}
export default function App(){
 const [notes,setNotes]=useState(readNotes);
 const [theme,setTheme]=useState(()=>localStorage.getItem("notenest_theme")||"light");
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(notes))},[notes]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem("notenest_theme",theme)},[theme]);
 const addNote=data=>setNotes(old=>[{...data,id:crypto.randomUUID(),createdAt:Date.now(),updatedAt:Date.now()},...old]);
 const updateNote=(id,data)=>setNotes(old=>old.map(n=>n.id===id?{...n,...data,updatedAt:Date.now()}:n));
 const deleteNote=id=>setNotes(old=>old.filter(n=>n.id!==id));
 return <div className="app"><Navbar theme={theme} toggle={()=>setTheme(t=>t==="light"?"dark":"light")}/><Routes><Route path="/" element={<Home notes={notes} addNote={addNote} updateNote={updateNote} deleteNote={deleteNote}/>}/><Route path="/about" element={<About/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes><footer>Made with React ✦ Your notes stay on this device.</footer></div>
}
import React,{useState,useEffect} from "react";
import {createRoot} from "react-dom/client";
import "./style.css";
function App(){
 const [mode,setMode]=useState("login"),[token,setToken]=useState(localStorage.getItem("token")||""),[user,setUser]=useState(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{
 if(!token){setUser(null);return;}
 fetch("/api/auth/me",{headers:{Authorization:"Bearer "+token}}).then(async r=>{if(!r.ok)throw Error();return r.json()}).then(setUser).catch(()=>{localStorage.removeItem("token");setToken("");setUser(null);setMsg("Session expired. Please log in again.");});
 },[token]);
 async function submit(e){
 e.preventDefault();setBusy(true);setMsg("");
 const data=Object.fromEntries(new FormData(e.currentTarget));
 try{
 const r=await fetch("/api/auth/"+(mode==="login"?"login":"register"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 const result=await r.json();if(!r.ok)throw Error(result.message||"Request failed");
 if(mode==="login"){localStorage.setItem("token",result.token);setToken(result.token);}
 else{setMode("login");setMsg("Registration successful. Please log in.");}
 }catch(e){setMsg(e.message);}finally{setBusy(false);}
 }
 function logout(){localStorage.removeItem("token");setToken("");setUser(null);setMode("login");setMsg("Logged out successfully.");}
 return <main><section><div className="brand">AUTH PORTAL</div>
 {user?<><h1>Dashboard</h1><p>Welcome, {user.name}!</p><div className="info"><p><b>Name:</b> {user.name}</p><p><b>Email:</b> {user.email}</p><p><b>Joined:</b> {new Date(user.createdAt).toLocaleDateString()}</p></div><button onClick={logout}>Logout</button></>:<>
 <h1>{mode==="login"?"Welcome back":"Create account"}</h1><p>{mode==="login"?"Sign in to your dashboard":"Register to get started"}</p>
 <form key={mode} onSubmit={submit}>
 {mode==="register"&&<label>Name<input name="name" required placeholder="Your name"/></label>}
 <label>Email<input type="email" name="email" required placeholder="you@example.com"/></label>
 <label>Password<input type="password" name="password" required minLength={6} placeholder="Minimum 6 characters"/></label>
 <button disabled={busy}>{busy?"Please wait...":mode==="login"?"Login":"Sign up"}</button></form>
 <p className="switch">{mode==="login"?"New here?":"Already registered?"} <button className="link" onClick={()=>{setMode(mode==="login"?"register":"login");setMsg("");}}>{mode==="login"?"Create account":"Login"}</button></p></>}
 {msg&&<p role="status" className="message">{msg}</p>}</section></main>
}
createRoot(document.getElementById("root")).render(<App/>);

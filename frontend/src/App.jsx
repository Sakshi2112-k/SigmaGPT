import './App.css';
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState } from 'react';
import { v1 as uuidv1 } from "uuid";
import Login from "./Login.jsx";
import Signup from "./Signup.jsx";

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
 
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [viewSignup, setViewSignup] = useState(false);

   const [theme, setTheme] = useState("dark");

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    theme, setTheme

  };

     document.body.setAttribute("data-theme", theme);

  // If not logged in → show Signup/Login page
  if (!token) {
    return viewSignup ? 
      <Signup switchLogin={() => setViewSignup(false)} /> :
      <Login 
        setToken={(token) => {
          setToken(token);
          localStorage.setItem("token", token);

          // Reset chat state for new login
          setPrevChats([]);
          setCurrThreadId(uuidv1());
          setNewChat(true);
        }} 
        switchSignup={() => setViewSignup(true)} 
      />;
  }

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
          <Sidebar token={token} setToken={setToken}></Sidebar>
          <ChatWindow token={token}></ChatWindow>
      </MyContext.Provider>
    </div>
  );
}

export default App;

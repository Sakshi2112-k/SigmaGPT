import "./ChatWindow.css";
import Chat from "./Chat.jsx";    
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import { ScaleLoader } from "react-spinners";

function ChatWindow({ token }) {
    const { prompt, setPrompt, reply, setReply, currThreadId, setPrevChats, setNewChat } = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");
    const [username, setUsername] = useState(""); // ✅ new state for logged-in user

    // ✅ Load username from localStorage
    useEffect(() => {
        const storedName = localStorage.getItem("username");
        if (storedName) setUsername(storedName);
    }, []);

    const getReply = async () => {
        if (!prompt.trim()) {
            setError("Message cannot be empty");
            return;
        }
        if (prompt.length > 500) {
            setError("Message too long (max 500 characters)");
            return;
        }
        if (!currThreadId) {
            setError("Thread ID is missing. Please start a new chat.");
            return;
        }

        setError("");
        setLoading(true);
        setNewChat(false);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: prompt,
                    threadId: currThreadId
                })
            });

            const res = await response.json();
            if (!response.ok) {
                if (res.errors && Array.isArray(res.errors)) {
                    setError(res.errors.map(e => e.msg).join(", "));
                } else if (res.error) {
                    setError(res.error);
                } else {
                    setError("Something went wrong. Try again.");
                }
                setLoading(false);
                return;
            }

            setReply(res.reply);
        } catch (err) {
            console.log(err);
            setError("Network or server error. Please try again later.");
        }
        setLoading(false);
    };

    useEffect(() => {
        if (prompt && reply) {
            setPrevChats(prevChats => (
                [...prevChats, { role: "user", content: prompt }, { role: "assistant", content: reply }]
            ));
        }
        setPrompt("");
    }, [reply]);

    const handleProfileClick = () => setIsOpen(!isOpen);

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/login";
    };

    return (
        <div className="chatWindow">
            <div className="navbar">
                <div className="nav-left">
                    <span className="logo">SigmaGPT</span>
                </div>

                {/* ✅ Center username */}
                <div className="nav-center">
                    {username && <span className="welcome-text">Hi, {username} 👋</span>}
                </div>

                <div className="nav-right">
                    <div className="userIconDiv" onClick={handleProfileClick}>
                        <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                    </div>
                </div>
            </div>

            {isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem" onClick={handleLogout}><i className="fa-solid fa-right-from-bracket"></i> Logout</div>
                </div>
            }

            <Chat />
            <ScaleLoader color="#fff" loading={loading} />

            <div className="chatInput">
                <div className="inputBox">
                    <input
                        placeholder="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' ? getReply() : ''}
                    />
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>

                {error && <p style={{ color: "red", fontSize: "0.9rem", marginTop: "5px" }}>{error}</p>}

                <p className="info">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    );
}

export default ChatWindow;



// import "./ChatWindow.css";
// import Chat from "./Chat.jsx";    
// import { MyContext } from "./MyContext.jsx";
// import { useContext, useState, useEffect } from "react";
// import { ScaleLoader } from "react-spinners";

// function ChatWindow({ token }) {
//     const {prompt, setPrompt, reply, setReply, currThreadId, setPrevChats, setNewChat} = useContext(MyContext);
//     const [loading, setLoading] = useState(false);
//     const [isOpen, setIsOpen] = useState(false);
//     const [error, setError] = useState("");   // ✅ new state for validation error

//     const getReply = async () => {
//         // ✅ FRONTEND VALIDATION
//         if (!prompt.trim()) {
//             setError("Message cannot be empty");
//             return;
//         }
//         if (prompt.length > 500) {
//             setError("Message too long (max 500 characters)");
//             return;
//         }
//         if (!currThreadId) {
//             setError("Thread ID is missing. Please start a new chat.");
//             return;
//         }

//         setError(""); // clear any previous errors
//         setLoading(true);
//         setNewChat(false);

//         try {
//             const response = await fetch("http://localhost:8080/api/chat", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                     "Authorization": `Bearer ${token}`
//                 },
//                 body: JSON.stringify({
//                     message: prompt,
//                     threadId: currThreadId
//                 })
//             });

//             // ✅ Backend validation error handling
//             const res = await response.json();
//             if (!response.ok) {
//                 // if backend sends validation errors, show them
//                 if (res.errors && Array.isArray(res.errors)) {
//                     setError(res.errors.map(e => e.msg).join(", "));
//                 } else if (res.error) {
//                     setError(res.error);
//                 } else {
//                     setError("Something went wrong. Try again.");
//                 }
//                 setLoading(false);
//                 return;
//             }

//             setReply(res.reply);
//         } catch(err) {
//             console.log(err);
//             setError("Network or server error. Please try again later.");
//         }
//         setLoading(false);
//     };

//     useEffect(() => {
//         if(prompt && reply) {
//             setPrevChats(prevChats => (
//                 [...prevChats, { role: "user", content: prompt }, { role: "assistant", content: reply }]
//             ));
//         }
//         setPrompt("");
//     }, [reply]);

//     const handleProfileClick = () => setIsOpen(!isOpen);

//     return (
//         <div className="chatWindow">
//             <div className="navbar">
//                 <span>SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>
//                 <div className="userIconDiv" onClick={handleProfileClick}>
//                     <span className="userIcon"><i className="fa-solid fa-user"></i></span>
//                 </div>
//             </div>

//             {isOpen && 
//                 <div className="dropDown">
//                     <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
//                     <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
//                 </div>
//             }

//             <Chat></Chat>
//             <ScaleLoader color="#fff" loading={loading} />

//             <div className="chatInput">
//                 <div className="inputBox">
//                     <input placeholder="Ask anything"
//                         value={prompt}
//                         onChange={(e) => setPrompt(e.target.value)}
//                         onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
//                     />
//                     <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
//                 </div>

//                 {/* ✅ Display validation or backend error */}
//                 {error && <p style={{ color: "red", fontSize: "0.9rem", marginTop: "5px" }}>{error}</p>}

//                 <p className="info">
//                     SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
//                 </p>
//             </div>
//         </div>
//     )
// }

// export default ChatWindow;

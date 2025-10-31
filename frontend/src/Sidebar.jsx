// import "./Sidebar.css";
// import { useContext, useEffect } from "react";
// import { MyContext } from "./MyContext";
// import {v1 as uuidv1} from "uuid";

// function Sidebar() {
//     const {allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats} = useContext(MyContext);

//     const getAllThreads = async () => {
//         try {
//             const response = await fetch("http://localhost:8080/api/thread");{
//                  headers: { Authorization: `Bearer ${token}` }
//             };
//             const res = await response.json();
//             const filteredData = res.map(thread => ({threadId: thread.threadId, title: thread.title}));
//             //console.log(filteredData);
//             setAllThreads(filteredData);
//         } catch(err) {
//             console.log(err);
//         }
//     };

//     useEffect(() => {
//         getAllThreads();
//     }, [currThreadId])

//     const createNewChat = () => {
//         setNewChat(true);
//         setPrompt("");
//         setReply(null);
//         setCurrThreadId(uuidv1());
//         setPrevChats([]);
//     }

//     const changeThread = async (newThreadId) => {
//         setCurrThreadId(newThreadId);

//         try {
//             const response = await fetch(`http://localhost:8080/api/thread/${newThreadId}`);
//             const res = await response.json();
//             console.log(res);
//             setPrevChats(res);
//             setNewChat(false);
//             setReply(null);
//         } catch(err) {
//             console.log(err);
//         }
//     }

//     const deleteThread = async (threadId) => {
//         try {
//             const response = await fetch(`http://localhost:8080/api/thread/${threadId}`, {method: "DELETE"});
//             const res = await response.json();
//             console.log(res);

//             //updated threads re-render
//             setAllThreads(prev => prev.filter(thread => thread.threadId !== threadId));

//             if(threadId === currThreadId) {
//                 createNewChat();
//             }

//         } catch(err) {
//             console.log(err);
//         }
//     }

//     return (
//         <section className="sidebar">
//             <button onClick={createNewChat}>
//                 <img src="src/assets/blacklogo.png" alt="gpt logo" className="logo"></img>
//                 <span><i className="fa-solid fa-pen-to-square"></i></span>
//             </button>

//             <ul className="history">
//                 {
//                     allThreads?.map((thread, idx) => (
//                         <li key={idx}
//                             onClick={(e) => changeThread(thread.threadId)}
//                             className={thread.threadId === currThreadId ? "highlighted": " "}
//                         >
//                             {thread.title}
//                             <i className="fa-solid fa-trash"
//                                 onClick={(e) => {
//                                     e.stopPropagation(); //stop event bubbling
//                                     deleteThread(thread.threadId);
//                                 }}
//                             ></i>
//                         </li>
//                     ))
//                 }
//             </ul>

//             <div className="sign">
//                 <p>By Sakshi Kudale &hearts;</p>
//             </div>
//         </section>
//     )
// }

// export default Sidebar;

import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext";
import { v1 as uuidv1 } from "uuid";

function Sidebar({ token, setToken }) {
  const {
    allThreads,
    setAllThreads,
    currThreadId,
    setNewChat,
    newChat,            // 👈 Added this line (we’ll use this to auto-refresh)
    setPrompt,
    setReply,
    setCurrThreadId,
    setPrevChats,
  } = useContext(MyContext);

  // ✅ Fetch all threads from backend
  const getAllThreads = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/thread`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const res = await response.json();
      setAllThreads(
        res.map((thread) => ({
          threadId: thread.threadId,
          title: thread.title,
        }))
      );
    } catch (err) {
      console.log(err);
    }
  };

  // ✅ Re-run when token or newChat changes
  useEffect(() => {
    getAllThreads();
  }, [token, newChat]); // 👈 added newChat to dependency list

  // ✅ Create new chat
  const createNewChat = () => {
    setPrompt("");
    setReply(null);
    setCurrThreadId(uuidv1());
    setPrevChats([]);
    setNewChat((prev) => !prev); // 👈 toggle newChat instead of just true
  };

  // ✅ Change existing thread
  const changeThread = async (newThreadId) => {
    setCurrThreadId(newThreadId);
    try {
      const response = await fetch(
        `http://localhost:8080/api/thread/${newThreadId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const res = await response.json();
      setPrevChats(res);
      setNewChat(false);
      setReply(null);
    } catch (err) {
      console.log(err);
    }
  };

  // ✅ Delete thread
  const deleteThread = async (threadId) => {
    try {
      await fetch(`http://localhost:8080/api/thread/${threadId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllThreads((prev) =>
        prev.filter((thread) => thread.threadId !== threadId)
      );
      if (threadId === currThreadId) createNewChat();
    } catch (err) {
      console.log(err);
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setPrevChats([]);
    setCurrThreadId(uuidv1());
    setNewChat(true);
  };

  // ✅ UI Section
  return (
    <section className="sidebar">
      <button onClick={createNewChat}>
        <img
          src="src/assets/blacklogo.png"
          alt="gpt logo"
          className="logo"
        />
        <span>
          <i className="fa-solid fa-pen-to-square"></i>
        </span>
      </button>

      <ul className="history">
        {allThreads?.map((thread, idx) => (
          <li
            key={idx}
            onClick={() => changeThread(thread.threadId)}
            className={thread.threadId === currThreadId ? "highlighted" : ""}
          >
            {thread.title}
            <i
              className="fa-solid fa-trash"
              onClick={(e) => {
                e.stopPropagation();
                deleteThread(thread.threadId);
              }}
            ></i>
          </li>
        ))}
      </ul>

      <div className="sign">
        <p>By Sakshi Kudale &hearts;</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </section>
  );
}

export default Sidebar;


// import "./Sidebar.css";
// import { useContext, useEffect } from "react";
// import { MyContext } from "./MyContext";
// import { v1 as uuidv1 } from "uuid";

// function Sidebar({ token, setToken }) {
//   const {
//     allThreads,
//     setAllThreads,
//     currThreadId,
//     setNewChat,
//     setPrompt,
//     setReply,
//     setCurrThreadId,
//     setPrevChats,
//   } = useContext(MyContext);

//   const getAllThreads = async () => {
//     try {
//       const response = await fetch("http://localhost:8080/api/thread", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const res = await response.json();
//       setAllThreads(
//         res.map((thread) => ({
//           threadId: thread.threadId,
//           title: thread.title,
//         }))
//       );
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   useEffect(() => {
//     getAllThreads();
//   }, [token]); // Only load when token changes (new login)

//   const createNewChat = () => {
//     setNewChat(true);
//     setPrompt("");
//     setReply(null);
//     setCurrThreadId(uuidv1());
//     setPrevChats([]);
//   };

//   const changeThread = async (newThreadId) => {
//     setCurrThreadId(newThreadId);
//     try {
//       const response = await fetch(
//         `http://localhost:8080/api/thread/${newThreadId}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       const res = await response.json();
//       setPrevChats(res);
//       setNewChat(false);
//       setReply(null);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   const deleteThread = async (threadId) => {
//     try {
//       const response = await fetch(
//         `http://localhost:8080/api/thread/${threadId}`,
//         {
//           method: "DELETE",
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       const res = await response.json();
//       setAllThreads((prev) =>
//         prev.filter((thread) => thread.threadId !== threadId)
//       );
//       if (threadId === currThreadId) createNewChat();
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     setToken(null);

//     // Reset chat state on logout
//     setPrevChats([]);
//     setCurrThreadId(uuidv1());
//     setNewChat(true);
//   };

//   return (
//     <section className="sidebar">
//       <button onClick={createNewChat}>
//         <img
//           src="src/assets/blacklogo.png"
//           alt="gpt logo"
//           className="logo"
//         ></img>
//         <span>
//           <i className="fa-solid fa-pen-to-square"></i>
//         </span>
//       </button>

//       <ul className="history">
//         {allThreads?.map((thread, idx) => (
//           <li
//             key={idx}
//             onClick={() => changeThread(thread.threadId)}
//             className={thread.threadId === currThreadId ? "highlighted" : " "}
//           >
//             {thread.title}
//             <i
//               className="fa-solid fa-trash"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 deleteThread(thread.threadId);
//               }}
//             ></i>
//           </li>
//         ))}
//       </ul>

//       <div className="sign">
//         <p>By Sakshi Kudale &hearts;</p>
//         <button onClick={handleLogout}>Logout</button>
//       </div>

//     </section>
//   );
// }

// export default Sidebar;

import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import { v4 as uuidv4 } from "uuid";
const router = express.Router();
import { verifyToken } from "../middleware/auth.js";
import { body, validationResult } from "express-validator";
//test
router.post("/test", async(req, res) => {
    try {
        const thread = new Thread({
            threadId: uuidv4(),
            title: "Testing New Thread2"
        });

        const response = await thread.save();
        res.send(response);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to save in DB"});
    }
});

//Get all threads
router.get("/thread",verifyToken, async(req, res) => {
    try {
        const threads = await Thread.find({userId: req.user.id}).sort({updatedAt: -1});
        //descending order of updatedAt...most recent data on top
        res.json(threads);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch threads"});
    }
});

router.get("/thread/:threadId", verifyToken, async(req, res) => {
    const {threadId} = req.params;

    try {
        const thread = await Thread.findOne({threadId, userId: req.user.id });

        if(!thread) {
            res.status(404).json({error: "Thread not found"});
        }

        res.json(thread.messages);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch chat"});
    }
});

router.delete("/thread/:threadId", async (req, res) => {
    const {threadId} = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({threadId});

        if(!deletedThread) {
            res.status(404).json({error: "Thread not found"});
        }

        res.status(200).json({success : "Thread deleted successfully"});

    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to delete thread"});
    }
});

router.post("/chat",
  verifyToken,
  [
    body("threadId")
      .trim()
      .notEmpty()
      .withMessage("Thread ID is required")
      .isString()
      .withMessage("Thread ID must be a string"),

    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message cannot be empty")
      .isLength({ max: 500 })
      .withMessage("Message too long (max 500 characters)"),
  ],
  async (req, res) => {
    // ✅ Check validation results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { threadId, message } = req.body;

    try {
      let thread = await Thread.findOne({ threadId });

      if (!thread) {
        // ✅ create new thread in DB
        thread = new Thread({
          threadId,
          title: message,
          messages: [{ role: "user", content: message }],
          userId: req.user.id,
        });
      } else {
        thread.messages.push({ role: "user", content: message });
      }

      const assistantReply = await getOpenAIAPIResponse(message);

      thread.messages.push({ role: "assistant", content: assistantReply });
      thread.updatedAt = new Date();

      await thread.save();
      res.json({ reply: assistantReply });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Something went wrong on the server" });
    }
  }
);


export default router;
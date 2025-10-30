import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ["user", "assistant"],
        required: [true, "Message role is required"], // ✅ added message
    },
    content: {
        type: String,
        required: [true, "Message content is required"], // ✅ added message
        minlength: [1, "Message cannot be empty"],       // ✅ added validation
        // maxlength: [500, "Message cannot exceed 500 characters"], // ✅ added validation
        trim: true                                       // ✅ remove leading/trailing spaces
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const ThreadSchema = new mongoose.Schema({
    threadId: {
        type: String,
        required: [true, "Thread ID is required"],
        unique: true,
        trim: true
    },
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: [true, "User ID is required"] 
    },
    title: {
        type: String,
        default: "New Chat",
        minlength: [1, "Title cannot be empty"],
        maxlength: [100, "Title cannot exceed 100 characters"],
        trim: true
    },
    messages: {
        type: [MessageSchema],
        validate: {
            validator: function (v) {
                return Array.isArray(v) && v.length > 0;
            },
            message: "A thread must contain at least one message" // ✅ custom validation
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// ✅ Automatically update `updatedAt` on each save
ThreadSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

export default mongoose.model("Thread", ThreadSchema);

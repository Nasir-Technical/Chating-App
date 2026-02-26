
import mongoose from "mongoose";


const messageSchema = new mongoose.Schema({
    room: {
        type: String,
        require: true,
    },
    username: {
        type: String,
        require: true,
    },
    text: {
        type: String,
        require: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
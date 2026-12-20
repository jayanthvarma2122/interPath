const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Task title is required"],
            trim: true,
            maxlength: [100, "Title must be 100 characters or less"]
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true,
            maxlength: [80, "Subject must be 80 characters or less"]
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            default: null,
            index: true
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, "Description must be 500 characters or less"],
            default: ""
        },
        priority: {
            type: String,
            enum: {
                values: ["Low", "Medium", "High"],
                message: "Priority must be Low, Medium or High"
            },
            default: "Medium"
        },
        status: {
            type: String,
            enum: {
                values: ["Pending", "In-Progress", "Completed"],
                message: "Status must be Pending, In-Progress or Completed"
            },
            default: "Pending"
        },
        dueDate: {
            type: Date,
            default: null
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User ID is required"],
            index: true
        }
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            versionKey: false,
            transform: (doc, ret) => {
                ret.id = ret._id.toString();
                return ret;
            }
        },
        toObject: {
            virtuals: true,
            versionKey: false,
            transform: (doc, ret) => {
                ret.id = ret._id.toString();
                return ret;
            }
        }
    }
);

taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, status: 1, priority: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ title: "text", subject: "text", description: "text" });

module.exports = mongoose.model("Task", taskSchema);

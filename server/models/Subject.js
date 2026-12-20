const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Subject name is required"],
            trim: true,
            minlength: [1, "Subject name is required"],
            maxlength: [80, "Subject name must be 80 characters or less"]
        },
        description: {
            type: String,
            trim: true,
            maxlength: [300, "Description must be 300 characters or less"],
            default: ""
        },
        color: {
            type: String,
            trim: true,
            default: "#4F46E5",
            match: [
                /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/,
                "Color must be a valid hex code (e.g. #4F46E5)"
            ]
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

subjectSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Subject", subjectSchema);

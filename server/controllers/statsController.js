const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatUTCDate = (date) => date.toISOString().slice(0, 10);

const getDashboardStats = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.user.id)) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Invalid user token."
            });
        }

        const userObjectId = new mongoose.Types.ObjectId(req.user.id);

        const todayUTC = new Date();
        todayUTC.setUTCHours(0, 0, 0, 0);

        const sevenDaysAgo = new Date(todayUTC);
        sevenDaysAgo.setUTCDate(todayUTC.getUTCDate() - 6);

        const [aggregationResult, totalSubjects] = await Promise.all([
            Task.aggregate([
                { $match: { userId: userObjectId } },
                {
                    $facet: {
                        byStatus: [
                            { $group: { _id: "$status", count: { $sum: 1 } } }
                        ],
                        byPriority: [
                            { $group: { _id: "$priority", count: { $sum: 1 } } }
                        ],
                        bySubject: [
                            {
                                $group: {
                                    _id: {
                                        subjectId: "$subjectId",
                                        subject: "$subject"
                                    },
                                    total: { $sum: 1 },
                                    completed: {
                                        $sum: {
                                            $cond: [
                                                { $eq: ["$status", "Completed"] },
                                                1,
                                                0
                                            ]
                                        }
                                    },
                                    inProgress: {
                                        $sum: {
                                            $cond: [
                                                { $eq: ["$status", "In-Progress"] },
                                                1,
                                                0
                                            ]
                                        }
                                    },
                                    pending: {
                                        $sum: {
                                            $cond: [
                                                { $eq: ["$status", "Pending"] },
                                                1,
                                                0
                                            ]
                                        }
                                    }
                                }
                            },
                            {
                                $lookup: {
                                    from: "subjects",
                                    localField: "_id.subjectId",
                                    foreignField: "_id",
                                    as: "subjectDoc"
                                }
                            },
                            {
                                $unwind: {
                                    path: "$subjectDoc",
                                    preserveNullAndEmptyArrays: true
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    subjectId: "$_id.subjectId",
                                    name: {
                                        $ifNull: ["$subjectDoc.name", "$_id.subject"]
                                    },
                                    color: {
                                        $ifNull: ["$subjectDoc.color", "#6B7280"]
                                    },
                                    total: 1,
                                    completed: 1,
                                    inProgress: 1,
                                    pending: 1
                                }
                            },
                            { $sort: { total: -1, name: 1 } }
                        ],
                        weeklyCreated: [
                            {
                                $match: { createdAt: { $gte: sevenDaysAgo } }
                            },
                            {
                                $group: {
                                    _id: {
                                        $dateToString: {
                                            format: "%Y-%m-%d",
                                            date: "$createdAt",
                                            timezone: "UTC"
                                        }
                                    },
                                    count: { $sum: 1 }
                                }
                            }
                        ],
                        weeklyCompleted: [
                            {
                                $match: {
                                    status: "Completed",
                                    updatedAt: { $gte: sevenDaysAgo }
                                }
                            },
                            {
                                $group: {
                                    _id: {
                                        $dateToString: {
                                            format: "%Y-%m-%d",
                                            date: "$updatedAt",
                                            timezone: "UTC"
                                        }
                                    },
                                    count: { $sum: 1 }
                                }
                            }
                        ]
                    }
                }
            ]),
            Subject.countDocuments({ userId: userObjectId })
        ]);

        const facets = aggregationResult[0] || {};

        const byStatus = {
            Pending: 0,
            "In-Progress": 0,
            Completed: 0
        };
        for (const item of facets.byStatus || []) {
            if (item._id in byStatus) {
                byStatus[item._id] = item.count;
            }
        }

        const byPriority = {
            Low: 0,
            Medium: 0,
            High: 0
        };
        for (const item of facets.byPriority || []) {
            if (item._id in byPriority) {
                byPriority[item._id] = item.count;
            }
        }

        const totalTasks =
            byStatus.Pending + byStatus["In-Progress"] + byStatus.Completed;
        const completionRate =
            totalTasks > 0
                ? Math.round((byStatus.Completed / totalTasks) * 100)
                : 0;

        const createdMap = new Map(
            (facets.weeklyCreated || []).map((item) => [item._id, item.count])
        );
        const completedMap = new Map(
            (facets.weeklyCompleted || []).map((item) => [item._id, item.count])
        );

        const weeklyProgress = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(sevenDaysAgo);
            d.setUTCDate(sevenDaysAgo.getUTCDate() + i);
            const dateKey = formatUTCDate(d);
            weeklyProgress.push({
                date: dateKey,
                day: DAY_NAMES[d.getUTCDay()],
                created: createdMap.get(dateKey) || 0,
                completed: completedMap.get(dateKey) || 0
            });
        }

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalTasks,
                    totalSubjects,
                    pending: byStatus.Pending,
                    inProgress: byStatus["In-Progress"],
                    completed: byStatus.Completed,
                    completionRate
                },
                byStatus,
                byPriority,
                subjectBreakdown: facets.bySubject || [],
                weeklyProgress
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboardStats
};

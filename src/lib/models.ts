import mongoose, { Schema, Document, Types } from "mongoose";

// ---------- User ----------
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "freelancer" | "client" | "admin" | "superadmin";
  status: "active" | "suspended" | "pending";
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["freelancer", "client", "admin", "superadmin"], default: "freelancer" },
      status: { type: String, enum: ["active", "suspended", "pending"], default: "active" },
  emailVerified: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0 },
  lockoutUntil: { type: Date, default: null },
  },
  { timestamps: true }
);
export const User = mongoose.models.User || mongoose.model("User", UserSchema);

// ---------- Freelancer Profile ----------
export interface IFreelancerProfile extends Document {
  userId: Types.ObjectId;
  headline: string;
  about: string;
  skills: string[];
  experience: { title: string; company: string; from: string; to: string; desc: string }[];
  education: { degree: string; school: string; year: string }[];
  hourlyRate: number;
  availability: "available" | "busy" | "unavailable";
  location: string;
  avatarUrl: string;
  coverUrl: string;
  github: string;
  website: string;
  cvUrl: string;
  talentScore: number;
  profileCompletion: number;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const FreelancerProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    headline: { type: String, default: "" },
    about: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experience: { type: Array, default: [] },
    education: { type: Array, default: [] },
    hourlyRate: { type: Number, default: 0 },
    availability: { type: String, enum: ["available", "busy", "unavailable"], default: "available" },
    location: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    github: { type: String, default: "" },
    website: { type: String, default: "" },
    cvUrl: { type: String, default: "" },
    talentScore: { type: Number, default: 0 },
    profileCompletion: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const FreelancerProfile = mongoose.models.FreelancerProfile || mongoose.model("FreelancerProfile", FreelancerProfileSchema);

// ---------- Project ----------
export interface IProject extends Document {
  clientId: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  duration: string;
  experienceLevel: "entry" | "intermediate" | "expert";
  status: "draft" | "pending" | "approved" | "rejected" | "closed";
  rejectionReason: string;
  proposalsCount: number;
  createdAt: Date;
  updatedAt: Date;
}
const ProjectSchema = new Schema(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, default: "Web Development" },
    skills: { type: [String], default: [] },
    budgetMin: { type: Number, default: 0 },
    budgetMax: { type: Number, default: 0 },
    duration: { type: String, default: "" },
    experienceLevel: { type: String, enum: ["entry", "intermediate", "expert"], default: "intermediate" },
    status: { type: String, enum: ["draft", "pending", "approved", "rejected", "closed"], default: "pending" },
    rejectionReason: { type: String, default: "" },
    proposalsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
ProjectSchema.index({ status: 1, category: 1, createdAt: -1 });
export const Project = mongoose.models.Project || mongoose.model("Project", ProjectSchema);

// ---------- Proposal ----------
export interface IProposal extends Document {
  projectId: Types.ObjectId;
  freelancerId: Types.ObjectId;
  coverLetter: string;
  bidAmount: number;
  deliveryDays: number;
  status: "submitted" | "shortlisted" | "accepted" | "rejected" | "withdrawn";
  createdAt: Date;
  updatedAt: Date;
}
const ProposalSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    freelancerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    coverLetter: { type: String, default: "" },
    bidAmount: { type: Number, required: true },
    deliveryDays: { type: Number, required: true },
    status: { type: String, enum: ["submitted", "shortlisted", "accepted", "rejected", "withdrawn"], default: "submitted" },
  },
  { timestamps: true }
);
export const Proposal = mongoose.models.Proposal || mongoose.model("Proposal", ProposalSchema);

// ---------- Contract ----------
export interface IContract extends Document {
  projectId: Types.ObjectId;
  clientId: Types.ObjectId;
  freelancerId: Types.ObjectId;
  proposalId: Types.ObjectId;
  title: string;
  amount: number;
  status: "awarded" | "active" | "in_review" | "completed" | "disputed" | "cancelled";
  milestones: { title: string; amount: number; dueDate: string; status: string }[];
  createdAt: Date;
  updatedAt: Date;
}
const ContractSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    clientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    freelancerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    proposalId: { type: Schema.Types.ObjectId, ref: "Proposal", required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["awarded", "active", "in_review", "completed", "disputed", "cancelled"], default: "awarded" },
    milestones: { type: Array, default: [] },
  },
  { timestamps: true }
);
export const Contract = mongoose.models.Contract || mongoose.model("Contract", ContractSchema);

// ---------- Deliverable ----------
export interface IDeliverable extends Document {
  contractId: Types.ObjectId;
  freelancerId: Types.ObjectId;
  title: string;
  description: string;
  fileUrl: string;
  status: "submitted" | "approved" | "rejected" | "revision_requested";
  feedback: string;
  createdAt: Date;
}
const DeliverableSchema = new Schema(
  {
    contractId: { type: Schema.Types.ObjectId, ref: "Contract", required: true },
    freelancerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    status: { type: String, enum: ["submitted", "approved", "rejected", "revision_requested"], default: "submitted" },
    feedback: { type: String, default: "" },
  },
  { timestamps: true }
);
export const Deliverable = mongoose.models.Deliverable || mongoose.model("Deliverable", DeliverableSchema);

// ---------- Assessment ----------
export interface IAssessment extends Document {
  title: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  mode: "mcq" | "coding" | "scenario";
  timeLimit: number;
  questions: Types.ObjectId[];
  createdBy: Types.ObjectId;
  published: boolean;
  createdAt: Date;
}
const AssessmentSchema = new Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    mode: { type: String, enum: ["mcq", "coding", "scenario"], default: "mcq" },
    timeLimit: { type: Number, default: 30 },
    questions: [{ type: Schema.Types.ObjectId, ref: "Question" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Assessment = mongoose.models.Assessment || mongoose.model("Assessment", AssessmentSchema);

// ---------- Question ----------
export interface IQuestion extends Document {
  assessmentId: Types.ObjectId;
  type: "mcq" | "code" | "scenario";
  prompt: string;
  options: string[];
  correctIndex: number;
  points: number;
  difficulty: string;
}
const QuestionSchema = new Schema(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: "Assessment" },
    type: { type: String, enum: ["mcq", "code", "scenario"], default: "mcq" },
    prompt: { type: String, required: true },
    options: { type: [String], default: [] },
    correctIndex: { type: Number, default: 0 },
    points: { type: Number, default: 1 },
    difficulty: { type: String, default: "medium" },
  },
  { timestamps: true }
);
export const Question = mongoose.models.Question || mongoose.model("Question", QuestionSchema);

// ---------- Attempt ----------
export interface IAttempt extends Document {
  assessmentId: Types.ObjectId;
  userId: Types.ObjectId;
  answers: { questionId: string; answer: number | string }[];
  score: number;
  total: number;
  percentage: number;
  timeTaken: number;
  status: "in_progress" | "completed";
  createdAt: Date;
}
const AttemptSchema = new Schema(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: "Assessment", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    answers: { type: Array, default: [] },
    score: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    timeTaken: { type: Number, default: 0 },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
  },
  { timestamps: true }
);
export const Attempt = mongoose.models.Attempt || mongoose.model("Attempt", AttemptSchema);

// ---------- Interview ----------
export interface IInterview extends Document {
  userId: Types.ObjectId;
  skill: string;
  difficulty: string;
  questions: { q: string; a: string; score: number; feedback: string }[];
  overallScore: number;
  report: string;
  status: "in_progress" | "completed";
  createdAt: Date;
}
const InterviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    skill: { type: String, required: true },
    difficulty: { type: String, default: "medium" },
    questions: { type: Array, default: [] },
    overallScore: { type: Number, default: 0 },
    report: { type: String, default: "" },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
  },
  { timestamps: true }
);
export const Interview = mongoose.models.Interview || mongoose.model("Interview", InterviewSchema);

// ---------- Portfolio ----------
export interface IPortfolioItem extends Document {
  userId: Types.ObjectId;
  title: string;
  description: string;
  type: "link" | "github" | "image" | "document";
  url: string;
  technologies: string[];
  verificationStatus: "pending" | "under_review" | "evidence_checked" | "human_reviewed" | "rejected";
  verificationNotes: string;
  createdAt: Date;
  updatedAt: Date;
}
const PortfolioItemSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["link", "github", "image", "document"], default: "link" },
    url: { type: String, default: "" },
    technologies: { type: [String], default: [] },
    verificationStatus: { type: String, enum: ["pending", "under_review", "evidence_checked", "human_reviewed", "rejected"], default: "pending" },
    verificationNotes: { type: String, default: "" },
  },
  { timestamps: true }
);
export const PortfolioItem = mongoose.models.PortfolioItem || mongoose.model("PortfolioItem", PortfolioItemSchema);

// ---------- Conversation & Message ----------
export interface IConversation extends Document {
  participants: Types.ObjectId[];
  projectId: Types.ObjectId | null;
  lastMessage: string;
  unread: Record<string, number>;
  createdAt: Date;
  updatedAt: Date;
}
const ConversationSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
    projectId: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    lastMessage: { type: String, default: "" },
    unread: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
export const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  content: string;
  attachments: string[];
  readBy: Types.ObjectId[];
  createdAt: Date;
}
const MessageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    attachments: { type: [String], default: [] },
    readBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);
export const Message = mongoose.models.Message || mongoose.model("Message", MessageSchema);

// ---------- Notification ----------
export interface INotification extends Document {
  userId: Types.ObjectId;
  type: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: Date;
}
const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, default: "info" },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const Notification = mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);

// ---------- Review ----------
export interface IReview extends Document {
  contractId: Types.ObjectId;
  reviewerId: Types.ObjectId;
  revieweeId: Types.ObjectId;
  rating: number;
  quality: number;
  communication: number;
  professionalism: number;
  timeliness: number;
  comment: string;
  createdAt: Date;
}
const ReviewSchema = new Schema(
  {
    contractId: { type: Schema.Types.ObjectId, ref: "Contract", required: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    revieweeId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true },
    quality: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    professionalism: { type: Number, default: 0 },
    timeliness: { type: Number, default: 0 },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);
export const Review = mongoose.models.Review || mongoose.model("Review", ReviewSchema);

// ---------- Transaction ----------
export interface ITransaction extends Document {
  userId: Types.ObjectId;
  contractId: Types.ObjectId | null;
  type: "payment" | "withdrawal" | "refund" | "fee";
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed";
  provider: string;
  providerRef: string;
  createdAt: Date;
}
const TransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    contractId: { type: Schema.Types.ObjectId, ref: "Contract", default: null },
    type: { type: String, enum: ["payment", "withdrawal", "refund", "fee"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    provider: { type: String, default: "sandbox" },
    providerRef: { type: String, default: "" },
  },
  { timestamps: true }
);
export const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);

// ---------- Support Ticket ----------
export interface ISupportTicket extends Document {
  userId: Types.ObjectId;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high";
  createdAt: Date;
}
const SupportTicketSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["open", "in_progress", "resolved", "closed"], default: "open" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  },
  { timestamps: true }
);
export const SupportTicket = mongoose.models.SupportTicket || mongoose.model("SupportTicket", SupportTicketSchema);

// ---------- CMS Content ----------
export interface ICMSContent extends Document {
  key: string;
  value: any;
  updatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
const CMSContentSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
export const CMSContent = mongoose.models.CMSContent || mongoose.model("CMSContent", CMSContentSchema);

// ---------- Admin Log ----------
export interface IAdminLog extends Document {
  actorId: Types.ObjectId;
  action: string;
  target: string;
  metadata: any;
  createdAt: Date;
}
const AdminLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    target: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
export const AdminLog = mongoose.models.AdminLog || mongoose.model("AdminLog", AdminLogSchema);

// ---------- Platform Settings ----------
export interface IPlatformSetting extends Document {
  key: string;
  value: any;
}
const PlatformSettingSchema = new Schema(
  { key: { type: String, required: true, unique: true }, value: { type: Schema.Types.Mixed } },
  { timestamps: true }
);
export const PlatformSetting = mongoose.models.PlatformSetting || mongoose.model("PlatformSetting", PlatformSettingSchema);

// ---------- Newsletter ----------
export interface INewsletterSubscriber extends Document {
  email: string;
  source: string;
  status: "subscribed" | "unsubscribed";
  createdAt: Date;
}
const NewsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    source: { type: String, default: "footer" },
    status: { type: String, enum: ["subscribed", "unsubscribed"], default: "subscribed" },
  },
  { timestamps: true }
);
export const NewsletterSubscriber = mongoose.models.NewsletterSubscriber || mongoose.model("NewsletterSubscriber", NewsletterSubscriberSchema);

// ---------- Saved items ----------
export interface ISavedItem extends Document {
  userId: Types.ObjectId;
  kind: "project" | "talent";
  targetId: Types.ObjectId;
  createdAt: Date;
}
const SavedItemSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    kind: { type: String, enum: ["project", "talent"], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true }
);
SavedItemSchema.index({ userId: 1, kind: 1, targetId: 1 }, { unique: true });
export const SavedItem = mongoose.models.SavedItem || mongoose.model("SavedItem", SavedItemSchema);

// ---------- Verification request ----------
export interface IVerificationRequest extends Document {
  userId: Types.ObjectId;
  kind: "identity" | "portfolio" | "skill";
  evidenceUrl: string;
  note: string;
  status: "pending" | "under_review" | "approved" | "rejected";
  reviewerNote: string;
  createdAt: Date;
  updatedAt: Date;
}
const VerificationRequestSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    kind: { type: String, enum: ["identity", "portfolio", "skill"], default: "portfolio" },
    evidenceUrl: { type: String, default: "" },
    note: { type: String, default: "" },
    status: { type: String, enum: ["pending", "under_review", "approved", "rejected"], default: "pending" },
    reviewerNote: { type: String, default: "" },
  },
  { timestamps: true }
);
export const VerificationRequest = mongoose.models.VerificationRequest || mongoose.model("VerificationRequest", VerificationRequestSchema);

// ---------- Community ----------
export interface ICommunityPost extends Document {
  authorId: Types.ObjectId;
  space: string;
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
  locked: boolean;
  reports: number;
  hidden: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const CommunityPostSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: String, default: "Freelancing" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
    locked: { type: Boolean, default: false },
    reports: { type: Number, default: 0 },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);
CommunityPostSchema.index({ space: 1, createdAt: -1 });
export const CommunityPost = mongoose.models.CommunityPost || mongoose.model("CommunityPost", CommunityPostSchema);

export interface ICommunityReply extends Document {
  postId: Types.ObjectId;
  authorId: Types.ObjectId;
  body: string;
  createdAt: Date;
}
const CommunityReplySchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "CommunityPost", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
  },
  { timestamps: true }
);
export const CommunityReply = mongoose.models.CommunityReply || mongoose.model("CommunityReply", CommunityReplySchema);

// ---------- Opportunity alerts ----------
export interface IOpportunityAlert extends Document {
  userId: Types.ObjectId;
  label: string;
  query: string;
  category: string;
  skills: string[];
  minBudget: number;
  createdAt: Date;
}
const OpportunityAlertSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    label: { type: String, required: true },
    query: { type: String, default: "" },
    category: { type: String, default: "" },
    skills: { type: [String], default: [] },
    minBudget: { type: Number, default: 0 },
  },
  { timestamps: true }
);
export const OpportunityAlert = mongoose.models.OpportunityAlert || mongoose.model("OpportunityAlert", OpportunityAlertSchema);

// ---------- Workspace tasks ----------
export interface IWorkspaceTask extends Document {
  contractId: Types.ObjectId;
  title: string;
  status: "todo" | "in_progress" | "done";
  assigneeId: Types.ObjectId | null;
  dueDate: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
}
const WorkspaceTaskSchema = new Schema(
  {
    contractId: { type: Schema.Types.ObjectId, ref: "Contract", required: true },
    title: { type: String, required: true },
    status: { type: String, enum: ["todo", "in_progress", "done"], default: "todo" },
    assigneeId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    dueDate: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);
export const WorkspaceTask = mongoose.models.WorkspaceTask || mongoose.model("WorkspaceTask", WorkspaceTaskSchema);

// ---------- Dispute ----------
export interface IDispute extends Document {
  contractId: Types.ObjectId;
  raisedBy: Types.ObjectId;
  reason: string;
  details: string;
  status: "open" | "investigating" | "resolved" | "rejected";
  resolution: string;
  createdAt: Date;
}
const DisputeSchema = new Schema(
  {
    contractId: { type: Schema.Types.ObjectId, ref: "Contract", required: true },
    raisedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    details: { type: String, default: "" },
    status: { type: String, enum: ["open", "investigating", "resolved", "rejected"], default: "open" },
    resolution: { type: String, default: "" },
  },
  { timestamps: true }
);
export const Dispute = mongoose.models.Dispute || mongoose.model("Dispute", DisputeSchema);

// ---------- Withdrawal request ----------
export interface IWithdrawalRequest extends Document {
  userId: Types.ObjectId;
  amount: number;
  method: string;
  destination: string;
  status: "pending" | "approved" | "paid" | "rejected";
  createdAt: Date;
}
const WithdrawalRequestSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    method: { type: String, default: "bank_transfer" },
    destination: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "paid", "rejected"], default: "pending" },
  },
  { timestamps: true }
);
export const WithdrawalRequest = mongoose.models.WithdrawalRequest || mongoose.model("WithdrawalRequest", WithdrawalRequestSchema);
// ---------- Password reset token ----------
export interface IPasswordResetToken extends Document {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt: Date;
}
const PasswordResetTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
PasswordResetTokenSchema.index({ userId: 1 });
PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const PasswordResetToken =
  mongoose.models.PasswordResetToken || mongoose.model("PasswordResetToken", PasswordResetTokenSchema);

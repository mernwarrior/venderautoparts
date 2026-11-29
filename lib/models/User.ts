import mongoose, { Schema, Document } from 'mongoose'

export type UserType = 'retailer' | 'mechanic'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
  city?: string
  pincode?: string
  role: 'user' | 'admin'
  userType: UserType
  points: number
  availableBalance: number
  totalEarned: number
  totalWithdrawn: number
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    pincode: { type: String, trim: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user', lowercase: true },
    userType: { type: String, enum: ['retailer', 'mechanic'], default: 'retailer', lowercase: true },
    points: { type: Number, default: 0 },
    availableBalance: { type: Number, default: 0 },
    totalEarned: { type: Number, default: 0 },
    totalWithdrawn: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

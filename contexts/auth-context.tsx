"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import {
  type User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"

interface UserProfile {
  uid: string
  email: string
  username: string
  createdAt: Date
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  bio?: string
  profileImage?: string
}

interface AuthContextType {
  user: User | null
  userProfile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, username: string) => Promise<void>
  logout: () => Promise<void>
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("Auth state changed:", user ? user.uid : "No user")
      setUser(user)

      if (user) {
        try {
          // Fetch user profile from Firestore
          console.log("Fetching user profile for:", user.uid)
          const userDoc = await getDoc(doc(db, "users", user.uid))
          if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile
            console.log("User profile loaded:", profile)
            setUserProfile(profile)
          } else {
            console.log("User profile not found, creating basic profile")
            // Create a basic profile if it doesn't exist
            const basicProfile: UserProfile = {
              uid: user.uid,
              email: user.email!,
              username: user.displayName || user.email!.split('@')[0],
              createdAt: new Date(),
            }
            await setDoc(doc(db, "users", user.uid), basicProfile)
            setUserProfile(basicProfile)
          }
        } catch (error) {
          console.error("Error fetching user profile:", error)
          // Create fallback profile
          const fallbackProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            username: user.displayName || user.email!.split('@')[0],
            createdAt: new Date(),
          }
          setUserProfile(fallbackProfile)
        }
      } else {
        setUserProfile(null)
      }

      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string, username: string) => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)

    // Update user profile
    await updateProfile(user, { displayName: username })

    // Create user document in Firestore
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      username,
      createdAt: new Date(),
    }

    await setDoc(doc(db, "users", user.uid), userProfile)
    setUserProfile(userProfile)
  }

  const logout = async () => {
    await signOut(auth)
  }

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) throw new Error("No user logged in")

    const updatedProfile = { ...userProfile, ...updates }
    await setDoc(doc(db, "users", user.uid), updatedProfile, { merge: true })
    setUserProfile(updatedProfile as UserProfile)

    // Update Firebase Auth profile if username changed
    if (updates.username) {
      await updateProfile(user, { displayName: updates.username })
    }
  }

  const value = {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    logout,
    updateUserProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

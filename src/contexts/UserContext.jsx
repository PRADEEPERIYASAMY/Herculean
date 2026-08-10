// src/contexts/UserContext.js
import React, { useContext, useState, useEffect } from "react";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useAuth } from "./AuthContext";

const UserContext = React.createContext();

export function useUser() {
    return useContext(UserContext);
}

export function UserProvider({ children }) {
    const { currentUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);

    useEffect(() => {
        async function fetchProfile() {
            if (currentUser) {
                const docRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProfile(docSnap.data());
                } else {
                    setProfile(null); // User exists, but no profile data yet
                }
            } else {
                setProfile(null);
            }
            setLoadingProfile(false);
        }
        fetchProfile();
    }, [currentUser]);

    // Function to save/update profile
    const saveProfile = async (data) => {
        if (!currentUser) return;
        await setDoc(doc(db, "users", currentUser.uid), data);
        setProfile(data); // Update local state immediately
    };

    const value = {
        profile,
        loadingProfile,
        saveProfile
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
}

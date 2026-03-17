import React, { createContext, useState, useEffect } from 'react';

// --- Module 24143: Ad Tracking Context ---
export const AdTrackingContext = createContext(false);

// --- Module 56957: Auth/Permissions ---
const DEFAULT_PERMISSIONS = {
    hasEarlyAccess: false,
    hasExamples: false,
    hasPlus: false,
    hasStudio: false,
    isTeamAdmin: false,
    isMattPerry: false
};

export const AuthContext = createContext<any>(null);
let isPermissionsFetching = false;

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [permissions, setPermissions] = useState<any>(null);

    useEffect(() => {
        if (permissions !== null || isPermissionsFetching) return;

        async function fetchPermissions() {
            isPermissionsFetching = true;
            
            // Check cache
            const cachedDate = localStorage.getItem("plus_check_date");
            const cachedStatus = localStorage.getItem("plus_status");
            
            if (cachedDate && cachedStatus) {
                const checkDate = new Date(parseInt(cachedDate));
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                
                if (checkDate > yesterday) {
                    try {
                        setPermissions(JSON.parse(cachedStatus));
                        return;
                    } catch (e) {
                        // Ignore parse errors
                    }
                }
            }

            // Check for motion-session cookie and fetch
            const hasSession = document.cookie
                .split(";")
                .map(c => c.trim())
                .some(c => c.startsWith("motion-session="));

            if (hasSession) {
                fetch("https://api.motion.dev/me/permissions", { credentials: "include" })
                    .then(res => res.json())
                    .then(data => {
                        if (data.hasPlus || data.hasExamples) {
                            localStorage.setItem("plus_check_date", Date.now().toString());
                            localStorage.setItem("plus_status", JSON.stringify(data));
                        }
                        setPermissions(data);
                    })
                    .catch(() => {
                        setPermissions(DEFAULT_PERMISSIONS);
                    });
            } else {
                setPermissions(DEFAULT_PERMISSIONS);
            }
        }
        
        fetchPermissions();
    }, []);

    return (
        <AuthContext.Provider value={permissions}>
            {children}
        </AuthContext.Provider>
    );
}

// --- Module 79716: Ad Tracking ---
const GA_STORAGE_KEY = "has_ga";

export function AdTrackingProvider({ children }: { children: React.ReactNode }) {
    const [isTrackingEnabled, setIsTrackingEnabled] = useState(false);

    useEffect(() => {
        const url = new URL(window.location.href);
        const hasAdParams = 
            url.searchParams.has("gclid") || 
            url.searchParams.has("gclsrc") || 
            url.searchParams.has("dclid") || 
            url.searchParams.has("wbraid") || 
            url.searchParams.has("gbraid");
            
        const hasCachedTracking = localStorage.getItem(GA_STORAGE_KEY);
        
        if (hasAdParams || hasCachedTracking) {
            localStorage.setItem(GA_STORAGE_KEY, "true");
            setIsTrackingEnabled(true);
        }
    }, []);

    return (
        <AdTrackingContext.Provider value={isTrackingEnabled}>
            {children}
        </AdTrackingContext.Provider>
    );
}

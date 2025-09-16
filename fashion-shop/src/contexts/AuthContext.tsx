import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: SupabaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, fullName: string) => Promise<any>;
  signOut: () => Promise<any>;
  isAdmin: boolean;
  adminInfo: any;
  checkAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInfo, setAdminInfo] = useState(null);

  // Check admin status
  const checkAdminStatus = async () => {
    if (!user) {
      setIsAdmin(false);
      setAdminInfo(null);
      return;
    }

    try {
      // Trực tiếp kiểm tra trong bảng admins bằng user ID
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error checking admin status:', error);
        // Fallback: kiểm tra bằng email nếu ID không khớp
        const { data: emailData, error: emailError } = await supabase
          .from('admins')
          .select('*')
          .eq('email', user.email)
          .maybeSingle();
        
        if (emailError) {
          console.error('Error checking admin by email:', emailError);
          setIsAdmin(false);
          setAdminInfo(null);
          return;
        }
        
        if (emailData) {
          // Cập nhật ID admin để khớp với auth user
          const { error: updateError } = await supabase
            .from('admins')
            .update({ id: user.id })
            .eq('email', user.email);
          
          if (updateError) {
            console.error('Error updating admin ID:', updateError);
          }
          
          setIsAdmin(true);
          setAdminInfo({ ...emailData, id: user.id });
        } else {
          setIsAdmin(false);
          setAdminInfo(null);
        }
        return;
      }

      if (data) {
        setIsAdmin(true);
        setAdminInfo(data);
      } else {
        setIsAdmin(false);
        setAdminInfo(null);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
      setAdminInfo(null);
    }
  };

  // Load user on mount (one-time check)
  useEffect(() => {
    async function loadUser() {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } finally {
        setLoading(false);
      }
    }
    loadUser();

    // Set up auth listener - KEEP SIMPLE, avoid any async operations in callback
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // NEVER use any async operations in callback
        setUser(session?.user || null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Check admin status when user changes
  useEffect(() => {
    checkAdminStatus();
  }, [user]);

  // Auth methods
  async function signIn(email: string, password: string) {
    return await supabase.auth.signInWithPassword({ email, password });
  }

  async function signUp(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    // Create user profile after successful signup
    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email: data.user.email!,
          full_name: fullName,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (profileError) {
        console.error('Error creating user profile:', profileError);
      }
    }

    return data;
  }

  async function signOut() {
    const result = await supabase.auth.signOut();
    setIsAdmin(false);
    setAdminInfo(null);
    return result;
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    isAdmin,
    adminInfo,
    checkAdminStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
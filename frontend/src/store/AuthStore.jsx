import { create } from 'zustand'
import { supabase } from '../supabase/cliente'


export const useAuthStore = create((set) => ({
    isAuth: false,
    signInWithGoogle: async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/home`
            }
        })
        if (error) throw error
    },

    signOut: async () => {
        try {
            const { error } = await supabase.auth.signOut()
            if (error) throw error
            else set({ isAuth: false })
        } catch (err) {
            console.error(err)
        }
    }
}))

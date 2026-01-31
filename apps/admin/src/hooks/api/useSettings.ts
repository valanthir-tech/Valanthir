import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface PlatformSetting {
    id: string
    key: string
    value: any
    description: string
    category: string
    is_sensitive: boolean
}

export function usePlatformSettings() {
    const [settings, setSettings] = useState<Record<string, any>>({})
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchSettings = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const { data, error } = await supabase
                .from('platform_settings')
                .select('*')

            if (error) throw error

            const settingsMap: Record<string, any> = {}
            data?.forEach((setting) => {
                settingsMap[setting.key] = setting.value
            })
            setSettings(settingsMap)
        } catch (err: any) {
            console.error('Failed to fetch settings:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSettings()
    }, [fetchSettings])

    const updateSettings = async (newSettings: Record<string, any>) => {
        setSaving(true)
        try {
            // Upsert each setting
            const updates = Object.entries(newSettings).map(([key, value]) => ({
                key,
                value,
                updated_at: new Date().toISOString()
            }))

            for (const update of updates) {
                const { error } = await supabase
                    .from('platform_settings')
                    .update({ value: update.value, updated_at: update.updated_at })
                    .eq('key', update.key)

                if (error) throw error
            }

            // Refresh local state to be sure
            await fetchSettings()
            return { success: true }
        } catch (err: any) {
            console.error('Failed to save settings:', err)
            return { success: false, error: err.message }
        } finally {
            setSaving(false)
        }
    }

    return { settings, loading, saving, error, updateSettings, refetch: fetchSettings }
}

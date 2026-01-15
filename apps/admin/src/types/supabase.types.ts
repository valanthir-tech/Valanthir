/**
 * Database types - Single source of truth from @valanthir/utils
 * 
 * To regenerate types after database schema changes:
 * 1. Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > packages/utils/src/database.types.ts
 * 2. All apps will automatically get the updated types
 */
export * from '@valanthir/utils/database.types'

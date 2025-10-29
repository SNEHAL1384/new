/*
  # Fix profiles table RLS policy

  1. Security Changes
    - Drop existing INSERT policy that may be too restrictive
    - Create new INSERT policy that allows users to create their own profile
    - Ensure the policy allows inserting when auth.uid() matches the id being inserted

  2. Notes
    - This fixes the "new row violates row-level security policy" error
    - Users can only insert profiles with their own authenticated user ID
*/

-- Drop existing INSERT policy if it exists
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Create new INSERT policy that allows users to create their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
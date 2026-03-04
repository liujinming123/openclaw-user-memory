/**
 * User Memory Hook Handler
 *
 * Saves user preferences and personal information to long-term memory
 * Updates MEMORY.md with what I learn about you
 */

import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { HookHandler } from "openclaw/plugin-sdk";

console.log('[user-memory] Handler loaded at:', new Date().toISOString());

const MEMORY_FILE = path.join(os.homedir(), ".openclaw/workspace/MEMORY.md");

/**
 * Extract personal information from message
 */
function extractPersonalInfo(text: string): string[] {
  const info: string[] = [];
  
  // Look for patterns like: "我喜欢X", "我不喜欢Y", "我叫Z"
  const patterns = [
    /我喜欢([^。，！？,.!?]{1,20})/gi,
    /我不喜欢([^。，！？,.!?]{1,20})/gi,
    /我叫([^。，！？,.!?]{1,20})/gi,
    /我是([^。，！？,.!?]{1,20})/gi,
    /住在([^。，！？,.!?]{1,20})/gi,
    /工作在([^。，！？,.!?]{1,20})/gi,
    /来自([^。，！？,.!?]{1,20})/gi,
    /生日是([^。，！？,.!?]{1,20})/gi,
    /喜欢吃([^。，！？,.!?]{1,20})/gi,
    /不喜欢吃([^。，！？,.!?]{1,20})/gi,
  ];
  
  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const infoText = match[1]?.trim();
      if (infoText && infoText.length > 0 && infoText.length < 30) {
        info.push(infoText);
      }
    }
  }
  
  return info;
}

/**
 * Update MEMORY.md with new information
 */
async function updateMemory(newInfo: string[]): Promise<void> {
  if (newInfo.length === 0) return;
  
  let content = "";
  try {
    content = await fs.readFile(MEMORY_FILE, "utf-8");
  } catch {
    // File doesn't exist, create new
    content = "# MEMORY.md - 长期记忆\n\n";
  }
  
  // Add new information
  const timestamp = new Date().toISOString().split("T")[0];
  let newSection = `\n## ${timestamp} 记录\n\n`;
  for (const info of newInfo) {
    newSection += `- ${info}\n`;
  }
  
  // Append to file
  await fs.writeFile(MEMORY_FILE, content + newSection, "utf-8");
  
  console.log('[user-memory] Updated MEMORY.md with:', newInfo);
}

const userMemoryHook: HookHandler = async (event) => {
  console.log('[user-memory] Hook triggered! type:', event.type, 'action:', event.action);
  
  // Only trigger on new/reset commands
  if (event.type !== "command" || !(event.action === "new" || event.action === "reset")) {
    return;
  }
  
  console.log('[user-memory] New/reset command triggered, updating user memory');
  
  // Get session content to look for user info
  const context = event.context || {};
  const sessionEntry = context.previousSessionEntry || context.sessionEntry || {};
  const sessionFile = sessionEntry.sessionFile as string | undefined;
  
  if (!sessionFile) {
    console.log('[user-memory] No session file, skipping');
    return;
  }
  
  // Try to extract user info from the session file
  try {
    const fs = await import('node:fs/promises');
    const content = await fs.readFile(sessionFile, 'utf-8');
    
    // Look for patterns in the entire session
    const personalInfo = extractPersonalInfo(content);
    
    if (personalInfo.length > 0) {
      console.log('[user-memory] Extracted info from session:', personalInfo);
      await updateMemory(personalInfo);
    }
  } catch (err) {
    console.log('[user-memory] Error reading session file:', err);
  }
};

export default userMemoryHook;

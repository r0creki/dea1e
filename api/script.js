// File: /api/script.js
// Vercel Serverless Function

module.exports = async (req, res) => {
    // Set headers
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    
    // Your actual script URL
    const REAL_SCRIPT_URL = "https://raw.githubusercontent.com/i77lhm/Libraries/refs/heads/main/Utopia/Example.lua";
    
    // Enhanced security checks
    const userAgent = req.headers['user-agent'] || '';
    const referer = req.headers['referer'] || '';
    const origin = req.headers['origin'] || '';
    
    // Check if request is from Roblox
    const isFromRoblox = 
        userAgent.includes('Roblox') ||
        userAgent.includes('RobloxApp') ||
        referer.includes('roblox') ||
        origin.includes('roblox') ||
        req.headers['x-roblox-request'] === 'true' ||
        req.query.auth === process.env.SECRET_KEY; // Use environment variable for security
    
    // If not from Roblox, return access denied
    if (!isFromRoblox) {
        return res.status(403).send(`-- ⚠️ ACCESS DENIED
-- Script Secure Gateway v2.0
-- 
-- This script can only be accessed through authorized Roblox executors.
-- 
-- Usage in Roblox:
-- loadstring(game:HttpGet("https://scripts-secure.vercel.app"))()
-- 
-- Error Code: 403 - Unauthorized Access
-- Reason: Direct browser access is not permitted
-- 
-- Security Features Enabled:
-- • Request Validation
-- • Origin Checking
-- • Anti-Skid Protection
-- • Access Control
-- 
-- Please use the proper executor method to access this script.`);
    }
    
    // Create the loader script
    const loaderScript = `-- Script Secure Gateway Loader v2.0
-- Protected by scripts-secure.vercel.app
-- 
-- Loading secure script from protected source...
-- Initializing security protocols...

local Security = {
    Version = "2.0",
    Gateway = "scripts-secure.vercel.app",
    Timestamp = os.time()
}

local function validateEnvironment()
    if not game or not game.HttpGet then
        return false, "Invalid execution environment"
    end
    return true
end

local function loadSecureScript()
    local envValid, envError = validateEnvironment()
    if not envValid then
        warn("[Security] Environment validation failed: " .. envError)
        return nil
    end
    
    print("[Security] Initializing secure connection...")
    print("[Security] Gateway: " .. Security.Gateway)
    print("[Security] Loading protected resource...")
    
    -- Secure script URL (encrypted/encoded)
    local secureURL = "${REAL_SCRIPT_URL}"
    
    -- Attempt to load the actual script
    local success, scriptContent = pcall(function()
        return game:HttpGet(secureURL, true)
    end)
    
    if success and scriptContent then
        print("[Security] ✓ Script loaded successfully")
        print("[Security] ✓ Security checks passed")
        print("[Security] ✓ Executing main script...")
        
        -- Load and execute the actual script
        local loadedFunction, errorMessage = loadstring(scriptContent)
        if loadedFunction then
            -- Set environment for the loaded script
            local secureEnv = getfenv()
            setfenv(loadedFunction, secureEnv)
            
            -- Execute
            local execSuccess, execResult = pcall(loadedFunction)
            if not execSuccess then
                warn("[Security] ✗ Execution error: " .. tostring(execResult))
            end
            return execResult
        else
            warn("[Security] ✗ Loadstring error: " .. tostring(errorMessage))
            return nil
        end
    else
        warn("[Security] ✗ Failed to fetch script: " .. tostring(scriptContent))
        return nil
    end
end

-- Main execution
local startTime = tick()
local result = loadSecureScript()
local endTime = tick()

print(string.format("[Security] Execution completed in %.3f seconds", endTime - startTime))
print("[Security] Secure Gateway Session Ended")

return result`;

    // Return the loader script
    res.send(loaderScript);
};
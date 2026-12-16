//using InventoryAPI.DTOs.Auth;
//using InventoryAPI.Models;
//using InventoryDB_Business;
//using InventoryDB_DataAccess;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.AspNetCore.RateLimiting;
//using Microsoft.Data.SqlClient;
//using Microsoft.IdentityModel.Tokens;
//using System.IdentityModel.Tokens.Jwt;
//using System.Linq;
//using System.Security.Claims;
//using System.Security.Cryptography;
//using System.Text;


//namespace userApi.Controllers
//{
//    // This controller is responsible for authentication-related actions,
//    // such as logging in and issuing JWT tokens.
//    [ApiController]
//    [Route("api/[controller]")]
//    public class AuthController : ControllerBase
//    {
//        private static string GenerateRefreshToken()
//        {
//            var bytes = new byte[64];
//            using var rng = RandomNumberGenerator.Create();
//            rng.GetBytes(bytes);
//            return Convert.ToBase64String(bytes);
//        }
//        // This endpoint handles user login.
//        // It verifies credentials and returns a JWT token if login succeeds.

//        private TokenResponse IssueTokens(clsUser user)
//        {
//            var claims = new[]
//            {
//        new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
//        new Claim("AccountID", user.AccountID.ToString()),
//        new Claim(ClaimTypes.Name, user.UserName),
//        new Claim(ClaimTypes.Role, user.RoleInfo.Name)
//    };

//            var key = new SymmetricSecurityKey(
//                Encoding.UTF8.GetBytes("THIS_IS_A_VERY_SECRET_KEY_123456"));   // same key as Program.cs

//            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

//            var jwt = new JwtSecurityToken(
//                issuer: "InventoryAPI",
//                audience: "InventoryAPIUsers",
//                claims: claims,
//                expires: DateTime.UtcNow.AddMinutes(35),
//                signingCredentials: creds
//            );

//            var refreshToken = GenerateRefreshToken();
//            user.RefreshTokenHash = BCrypt.Net.BCrypt.HashPassword(refreshToken);
//            user.RefreshTokenExpiresAt = DateTime.UtcNow.AddDays(7);
//            user.RefreshTokenRevokedAt = null;

//            return new TokenResponse
//            {
//                AccessToken = new JwtSecurityTokenHandler().WriteToken(jwt),
//                RefreshToken = refreshToken
//            };
//        }

//        [HttpPost("login")]
//        [EnableRateLimiting("AuthLimiter")]
//        public IActionResult Login([FromBody] LoginRequest request)
//        {
//            // Step 1: Find the user by email from the in-memory data store.
//            // Email acts as the unique login identifier.
//            var user = clsUser.Login(request.UserName, request.Password);


//            // If no user is found with the given email,
//            // return 401 Unauthorized without revealing which field was wrong.
//            if (user == null)
//                return Unauthorized("Invalid credentials");
//            if (!user.IsActive)
//                return Unauthorized("You are deactivated");

//            var Tokens = IssueTokens(user);

//            return Ok(new
//            {
//                AccessToken = Tokens.AccessToken,
//                RefreshToken = Tokens.RefreshToken,
//                User = new { user.UDTO, permissions = clsPermissions.GetPermissions(user.RoleID) }
//            });
//        }
//        [HttpPost("refresh")]
//        [EnableRateLimiting("AuthLimiter")]
//        public IActionResult Refresh([FromBody] RefreshRequest request)
//        {
//            var user = clsUser.FindByUserName(request.UserName);

//            if (user == null)
//                return Unauthorized("Invalid refresh request");

//            if (user.RefreshTokenRevokedAt != null)
//                return Unauthorized("Refresh token is revoked");

//            if (user.RefreshTokenExpiresAt == null || user.RefreshTokenExpiresAt <= DateTime.UtcNow)
//                return Unauthorized("Refresh token expired");

//            bool refreshValid = BCrypt.Net.BCrypt.Verify(request.RefreshToken, user.RefreshTokenHash);
//            if (!refreshValid)
//                return Unauthorized("Invalid refresh token");

//            // Issue NEW access token (same claims & signing settings as login)
//            return Ok(IssueTokens(user));
//        }
//        [HttpPost("logout")]
//        public IActionResult Logout([FromBody] LogoutRequest request)
//        {
//            var user = clsUser.FindByUserName(request.UserName);

//            if (user == null)
//                return Ok(); // Do not reveal if user exists

//            bool refreshValid = BCrypt.Net.BCrypt.Verify(request.RefreshToken, user.RefreshTokenHash);
//            if (!refreshValid)
//                return Ok();

//            user.RefreshTokenRevokedAt = DateTime.UtcNow;
//            return Ok("Logged out successfully");
//        }

//        [HttpPost("Register", Name = "Register")]
//        [EnableRateLimiting("AuthLimiter")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        [ProducesResponseType(StatusCodes.Status409Conflict)]
//        public ActionResult Register([FromBody] RegisterRequest request)
//        {
//            if (request == null)
//                return BadRequest("Invalid data.");

//            int AccountID = -1, UserID = -1;

//            try
//            {
//                clsAccount.Register(request.AccountName, request.UserName, request.Password,
//                    request.AccountImagePath, ref AccountID, ref UserID);

//                return StatusCode(StatusCodes.Status201Created, new { AccountID, UserID });
//            }
//            catch (ArgumentException ex)
//            {
//                return BadRequest(ex.Message);
//            }
//            catch (SqlException ex) when (ex.Number == 50061 || ex.Number == 50062 || ex.Number == 50065)
//            {
//                return BadRequest(ex.Message);
//            }
//            catch (SqlException ex) when (ex.Number == 50063)
//            {
//                return Conflict(ex.Message);
//            }
//            catch (Exception)
//            {
//                return StatusCode(500, "Could not register.");
//            }
//        }

//    }
//}


//using InventoryAPI.DTOs.Auth;
//using InventoryAPI.Models;
//using InventoryDB_Business;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.AspNetCore.RateLimiting;
//using Microsoft.Data.SqlClient;
//using Microsoft.IdentityModel.Tokens;
//using StackExchange.Redis;
//using System.IdentityModel.Tokens.Jwt;
//using System.Security.Claims;
//using System.Security.Cryptography;
//using System.Text;

//namespace userApi.Controllers
//{
//    [ApiController]
//    [Route("api/[controller]")]
//    public class AuthController : ControllerBase
//    {
//        private readonly IDatabase _redis;
//        private readonly IConfiguration _configuration;

//        private const int RefreshTokenDays = 7;

//        public AuthController(
//            IConnectionMultiplexer redis,
//            IConfiguration configuration)
//        {
//            _redis = redis.GetDatabase();
//            _configuration = configuration;
//        }

//        // Generate a cryptographically secure refresh token.
//        private static string GenerateRefreshToken()
//        {
//            var bytes = RandomNumberGenerator.GetBytes(32);
//            return Convert.ToBase64String(bytes);
//        }

//        // Redis key for each user's refresh token.
//        private static string GetRefreshTokenKey(int userId)
//        {
//            return $"refresh_token:{userId}";
//        }

//        // Generate JWT access token.
//        private string GenerateAccessToken(clsUser user)
//        {
//            var claims = new[]
//            {
//                new Claim(
//                    ClaimTypes.NameIdentifier,
//                    user.UserID.ToString()),

//                new Claim(
//                    "AccountID",
//                    user.AccountID.ToString()),

//                new Claim(
//                    ClaimTypes.Name,
//                    user.UserName),

//                new Claim(
//                    ClaimTypes.Role,
//                    user.RoleInfo.Name)
//            };

//            var secret = _configuration["Jwt:Key"]
//                ?? throw new InvalidOperationException(
//                    "JWT signing key is missing.");

//            var key = new SymmetricSecurityKey(
//                Encoding.UTF8.GetBytes(secret));

//            var credentials = new SigningCredentials(
//                key,
//                SecurityAlgorithms.HmacSha256);

//            var jwt = new JwtSecurityToken(
//                issuer: _configuration["Jwt:Issuer"],
//                audience: _configuration["Jwt:Audience"],
//                claims: claims,
//                expires: DateTime.UtcNow.AddMinutes(35),
//                signingCredentials: credentials
//            );

//            return new JwtSecurityTokenHandler()
//                .WriteToken(jwt);
//        }

//        // Create tokens and store refresh token hash in Redis.
//        private async Task<TokenResponse> IssueTokens(clsUser user)
//        {
//            var accessToken = GenerateAccessToken(user);

//            var refreshToken = GenerateRefreshToken();

//            var refreshTokenHash =
//                BCrypt.Net.BCrypt.HashPassword(refreshToken);

//            string key = GetRefreshTokenKey(user.UserID);

//            await _redis.StringSetAsync(
//                key,
//                refreshTokenHash,
//                TimeSpan.FromDays(RefreshTokenDays)
//            );

//            return new TokenResponse
//            {
//                AccessToken = accessToken,
//                RefreshToken = refreshToken
//            };
//        }

//        // LOGIN
//        [HttpPost("login")]
//        [EnableRateLimiting("AuthLimiter")]
//        public async Task<IActionResult> Login(
//            [FromBody] LoginRequest request)
//        {
//            var user = clsUser.Login(
//                request.UserName,
//                request.Password);

//            if (user == null)
//                return Unauthorized("Invalid credentials");

//            if (!user.IsActive)
//                return Unauthorized("You are deactivated");

//            var tokens = await IssueTokens(user);

//            return Ok(new
//            {
//                AccessToken = tokens.AccessToken,
//                RefreshToken = tokens.RefreshToken,

//                User = new
//                {
//                    user.UDTO,
//                    permissions =
//                        clsPermissions.GetPermissions(user.RoleID)
//                }
//            });
//        }

//        // REFRESH TOKEN
//        [HttpPost("refresh")]
//        [EnableRateLimiting("AuthLimiter")]
//        public async Task<IActionResult> Refresh(
//            [FromBody] RefreshRequest request)
//        {
//            if (string.IsNullOrWhiteSpace(request.UserName) ||
//                string.IsNullOrWhiteSpace(request.RefreshToken))
//            {
//                return Unauthorized("Invalid refresh request");
//            }

//            var user = clsUser.FindByUserName(request.UserName);

//            if (user == null || !user.IsActive)
//                return Unauthorized("Invalid refresh request");

//            string key = GetRefreshTokenKey(user.UserID);

//            // Retrieve stored hash from Redis.
//            RedisValue storedHash = await _redis.StringGetAsync(key);

//            if (storedHash.IsNull)
//                return Unauthorized("Refresh token expired or revoked");

//            // Verify supplied refresh token.
//            if (!BCrypt.Net.BCrypt.Verify(
//                request.RefreshToken,
//                storedHash.ToString()))
//            {
//                return Unauthorized("Invalid refresh token");
//            }

//            // Generate a replacement refresh token.
//            string newRefreshToken = GenerateRefreshToken();

//            string newRefreshTokenHash =
//                BCrypt.Net.BCrypt.HashPassword(newRefreshToken);

//            // Atomically replace the old token only if it is
//            // still the currently stored token.
//            const string script = @"
//                if redis.call('GET', KEYS[1]) == ARGV[1] then
//                    redis.call(
//                        'SET',
//                        KEYS[1],
//                        ARGV[2],
//                        'EX',
//                        ARGV[3]
//                    )
//                    return 1
//                end
//                return 0
//            ";

//            var result = await _redis.ScriptEvaluateAsync(
//                script,
//                new RedisKey[] { key },
//                new RedisValue[]
//                {
//                    storedHash,
//                    newRefreshTokenHash,
//                    (int)TimeSpan.FromDays(RefreshTokenDays).TotalSeconds
//                }
//            );

//            // Another request may already have rotated the token.
//            if ((int)result != 1)
//                return Unauthorized("Refresh token already used");

//            var tokens = new TokenResponse
//            {
//                AccessToken = GenerateAccessToken(user),
//                RefreshToken = newRefreshToken
//            };

//            return Ok(tokens);
//        }

//        // LOGOUT
//        [HttpPost("logout")]
//        public async Task<IActionResult> Logout(
//            [FromBody] LogoutRequest request)
//        {
//            if (string.IsNullOrWhiteSpace(request.UserName) ||
//                string.IsNullOrWhiteSpace(request.RefreshToken))
//            {
//                return Ok();
//            }

//            var user = clsUser.FindByUserName(request.UserName);

//            if (user == null)
//                return Ok();

//            string key = GetRefreshTokenKey(user.UserID);

//            RedisValue storedHash =
//                await _redis.StringGetAsync(key);

//            if (storedHash.IsNull)
//                return Ok();

//            if (!BCrypt.Net.BCrypt.Verify(
//                request.RefreshToken,
//                storedHash.ToString()))
//            {
//                return Ok();
//            }

//            // Delete only if the stored token is still the one
//            // that was verified. This avoids deleting a newer session.
//            const string script = @"
//                if redis.call('GET', KEYS[1]) == ARGV[1] then
//                    return redis.call('DEL', KEYS[1])
//                end
//                return 0
//            ";

//            await _redis.ScriptEvaluateAsync(
//                script,
//                new RedisKey[] { key },
//                new RedisValue[] { storedHash }
//            );

//            return Ok("Logged out successfully");
//        }

//        // REGISTER
//        [HttpPost("Register", Name = "Register")]
//        [EnableRateLimiting("AuthLimiter")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        [ProducesResponseType(StatusCodes.Status409Conflict)]
//        public ActionResult Register(
//            [FromBody] RegisterRequest request)
//        {
//            if (request == null)
//                return BadRequest("Invalid data.");

//            int AccountID = -1;
//            int UserID = -1;

//            try
//            {
//                clsAccount.Register(
//                    request.AccountName,
//                    request.UserName,
//                    request.Password,
//                    request.AccountImagePath,
//                    ref AccountID,
//                    ref UserID);

//                return StatusCode(
//                    StatusCodes.Status201Created,
//                    new { AccountID, UserID });
//            }
//            catch (ArgumentException ex)
//            {
//                return BadRequest(ex.Message);
//            }
//            catch (SqlException ex) when (
//                ex.Number == 50061 ||
//                ex.Number == 50062 ||
//                ex.Number == 50065)
//            {
//                return BadRequest(ex.Message);
//            }
//            catch (SqlException ex) when (ex.Number == 50063)
//            {
//                return Conflict(ex.Message);
//            }
//            catch (Exception)
//            {
//                return StatusCode(500, "Could not register.");
//            }
//        }
//    }
//}


using InventoryAPI.DTOs.Auth;
using InventoryAPI.Models;
using InventoryDB_Business;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;
using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace userApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;

        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // Refresh token data stored in application memory.
        private class RefreshTokenData
        {
            public string Hash { get; set; } = string.Empty;
            public DateTime ExpiresAt { get; set; }
        }

        // One refresh token per user.
        private static readonly ConcurrentDictionary<int, RefreshTokenData>
            RefreshTokens = new();

        // Generate secure random refresh token.
        private static string GenerateRefreshToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);
            return Convert.ToBase64String(bytes);
        }

        // Generate JWT access token.
        private string GenerateAccessToken(clsUser user)
        {
            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.UserID.ToString()),

                new Claim(
                    "AccountID",
                    user.AccountID.ToString()),

                new Claim(
                    ClaimTypes.Name,
                    user.UserName),

                new Claim(
                    ClaimTypes.Role,
                    user.RoleInfo.Name)
            };

            var secret = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException(
                    "JWT signing key is missing.");

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(secret));

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256);

            var jwt = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(30),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(jwt);
        }

        // Generate access token and refresh token.
        private TokenResponse IssueTokens(clsUser user)
        {
            var accessToken = GenerateAccessToken(user);

            var refreshToken = GenerateRefreshToken();

            var refreshTokenHash =
                BCrypt.Net.BCrypt.HashPassword(refreshToken);

            RefreshTokens[user.UserID] = new RefreshTokenData
            {
                Hash = refreshTokenHash,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };

            return new TokenResponse
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken
            };
        }

        // LOGIN
        [HttpPost("login")]
        [EnableRateLimiting("AuthLimiter")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            if (request == null)
                return BadRequest("Invalid data.");

            var user = clsUser.Login(
                request.UserName,
                request.Password);

            if (user == null)
                return Unauthorized("Invalid credentials");

            if (!user.IsActive)
                return Unauthorized("You are deactivated");

            var tokens = IssueTokens(user);

            return Ok(new
            {
                AccessToken = tokens.AccessToken,
                RefreshToken = tokens.RefreshToken,

                User = new
                {
                    UDTO = user.ULoginDTO,
                    permissions =
                        clsPermissions.GetPermissions(user.RoleID)
                }
            });
        }

        // REFRESH
        [HttpPost("refresh")]
        [EnableRateLimiting("AuthLimiter")]
        public IActionResult Refresh([FromBody] RefreshRequest request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.UserName) ||
                string.IsNullOrWhiteSpace(request.RefreshToken))
            {
                return Unauthorized("Invalid refresh request");
            }

            var user = clsUser.FindByUserName(request.UserName);

            if (user == null || !user.IsActive)
                return Unauthorized("Invalid refresh request");

            if (!RefreshTokens.TryGetValue(user.UserID, out var stored))
                return Unauthorized("Refresh token not found");

            if (stored.ExpiresAt <= DateTime.UtcNow)
            {
                RefreshTokens.TryRemove(user.UserID, out _);
                return Unauthorized("Refresh token expired");
            }

            if (!BCrypt.Net.BCrypt.Verify(
                request.RefreshToken,
                stored.Hash))
            {
                return Unauthorized("Invalid refresh token");
            }

            // Generate new tokens.
            // The old refresh token is replaced.
            var tokens = IssueTokens(user);

            return Ok(tokens);
        }

        // LOGOUT
        [HttpPost("logout")]
        public IActionResult Logout([FromBody] LogoutRequest request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.UserName) ||
                string.IsNullOrWhiteSpace(request.RefreshToken))
            {
                return Ok();
            }

            var user = clsUser.FindByUserName(request.UserName);

            if (user == null)
                return Ok();

            if (!RefreshTokens.TryGetValue(user.UserID, out var stored))
                return Ok();

            if (!BCrypt.Net.BCrypt.Verify(
                request.RefreshToken,
                stored.Hash))
            {
                return Ok();
            }

            // Revoke refresh token.
            // Only remove the token if it is still the verified token.
            ((ICollection<KeyValuePair<int, RefreshTokenData>>)RefreshTokens)
                .Remove(new KeyValuePair<int, RefreshTokenData>(
                    user.UserID, stored));

            return Ok("Logged out successfully");
        }

        // REGISTER
        [HttpPost("Register", Name = "Register")]
        [EnableRateLimiting("AuthLimiter")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public ActionResult Register([FromBody] RegisterRequest request)
        {
            if (request == null)
                return BadRequest("Invalid data.");

            int AccountID = -1;
            int UserID = -1;

            try
            {
                clsAccount.Register(
                    request.AccountName,
                    request.UserName,
                    request.Password,
                    request.AccountImagePath,
                    ref AccountID,
                    ref UserID);

                return StatusCode(
                    StatusCodes.Status201Created,
                    new { AccountID, UserID });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (SqlException ex) when (
                ex.Number == 50061 ||
                ex.Number == 50062 ||
                ex.Number == 50065)
            {
                return BadRequest(ex.Message);
            }
            catch (SqlException ex) when (ex.Number == 50063)
            {
                return Conflict(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Could not register.");
            }
        }
    }
}

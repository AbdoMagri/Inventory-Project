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

using InventoryDB_Business;
using InventoryDB_DataAccess;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;
using System.Security.Claims;
using System.Threading.Tasks;

namespace InventoryAPI.Controllers
{
    [Authorize]
    [Route("api/Users")]
    [ApiController]
    public class UsersController : AppControllerBase
    {
    public class NewUserDTO
    {
        public clsUserData.UserDTO User { get; set; }
        public string Password { get; set; }
    }
        public class ChangePasswordDTO
        {
            public string OldPassword { get; set; }
            public string NewPassword { get; set; }
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("All", Name = "GetAllUsers")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public ActionResult<IEnumerable<clsUserData.UserDTO>> GetAllUsers()
        {
            List<clsUserData.UserDTO> UsersList = clsUser.GetAllUsers(AccountID);
            if (UsersList.Count == 0)
            {
                return NotFound("No Users Found!");
            }
            return Ok(UsersList);
        }

        [HttpGet("{id}", Name = "GetUserByID")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<clsUserData.UserDTO>> GetUserById(int id, [FromServices] IAuthorizationService authorizationService)
        {
            if (id < 1)
            {
                return BadRequest($"Not accepted ID {id}");
            }
            clsUser UserD = clsUser.FindByUserID(id);

            if (UserD == null) {
                return NotFound($"User with ID {id} not found.");
            }

            var authResult = await authorizationService.AuthorizeAsync(
     User,
     new OwnershipResource
     {
         Id = id,
         AdminCheack = true,
         Type = OwnershipType.User
     },
     "UserOrAccountOwner"
 );

            if (!authResult.Succeeded)
                return Forbid();

            clsUserData.UserDTO UDTO = UserD.UDTO;

            return Ok(UDTO);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost(Name = "AddUser")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public ActionResult<clsUserData.UserDTO> AddUser(NewUserDTO DTO)
        {
            if (DTO == null || string.IsNullOrEmpty(DTO.User.UserName) || string.IsNullOrEmpty(DTO.User.RoleName)) {
                return BadRequest("Invalid User Data");
            }
            if (clsUser.isUserExist(DTO.User.UserName))
                return BadRequest("Username already exists");

            clsUser User = new clsUser(new clsUserData.UserDTO(DTO.User.Id, DTO.User.UserName, DTO.User.RoleName, DTO.User.IsActive), AccountID, DTO.Password);
            User.Save();

            DTO.User.Id = User.UserID;

            return CreatedAtRoute("GetUserById", new {AccountID ,id = DTO.User.Id}, DTO.User);
        }

        
        [HttpPut("{id}",Name ="UpdateUser")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<clsUserData.UserDTO>> UpdateUser(int id, clsUserData.UserDTO updatedUser, [FromServices] IAuthorizationService authorizationService)
        {
            if (id < 1 || updatedUser == null || string.IsNullOrEmpty(updatedUser.UserName))
            {
                return BadRequest("Invalid User Data.");
            }
            clsUser UserD = clsUser.FindByUserID(id);

            if (UserD == null) {
                return NotFound($"User Not Found");
            }
            var authResult = await authorizationService.AuthorizeAsync(
    User,
    new OwnershipResource
    {
        Id = id,
        AdminCheack = true,
        Type = OwnershipType.User
    },
    "UserOrAccountOwner"
);

            if (!authResult.Succeeded)
                return Forbid();
            UserD.UserName = updatedUser.UserName;
            UserD.RoleInfo = clsRole.FindByName(updatedUser.RoleName);
            UserD.RoleID = UserD.RoleInfo.RoleID;
            UserD.IsActive = updatedUser.IsActive;
            UserD.Save();

            return Ok(UserD.UDTO);
        }

        
        [HttpPatch("{id:int}", Name = "ChangePassword")]
        [EnableRateLimiting("PasswordLimiter")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> ChangeUserPassword(
            int id, [FromBody] ChangePasswordDTO DTO, [FromServices] IAuthorizationService authorizationService)
        {
            if (id <= 0)
            {
                return BadRequest("Invalid user ID.");
            }

            if (string.IsNullOrWhiteSpace(DTO.NewPassword))
            {
                return BadRequest("Password cannot be empty.");
            }
            var authResult = await authorizationService.AuthorizeAsync(
    User,
    new OwnershipResource
    {
        Id = id,
        AdminCheack = true,
        Type = OwnershipType.User
    },
    "UserOrAccountOwner"
);

            if (!authResult.Succeeded)
                return Forbid();

            DTO.NewPassword = DTO.NewPassword.Trim();

            if (DTO.NewPassword.Length < 8)
            {
                return BadRequest(new { message = "Password must be at least 8 characters long." });
            }

            if (DTO.NewPassword.Length > 20)
            {
                return BadRequest(new { message = "Password cannot exceed 20 characters." });
            }

            clsUser user = clsUser.FindByUserID(id);

            if (user == null)
            {
                return NotFound(new { message = "User not found." });
            }

            if (!user.VerifyPassword(DTO.OldPassword))
            {
                return BadRequest(new { message = "Password incorrect." });
            }

            if (!user.ChangePassword(DTO.NewPassword))
            {
                return BadRequest(new { message = "Failed to change the password." });
            }

            return Ok(new { message = "Password changed successfully." });
        }
        [Authorize(Roles = "Admin")]
        [HttpPatch("{id:int}/toggle", Name = "ToggleUserActive")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public ActionResult ToggleUserActive( int id)
        {

            if (id < 1)
                return BadRequest("Invalid user data.");

            // Both come from the token, never from the request
            int AccountID = int.Parse(User.FindFirstValue("AccountID")!);
            int ActingUserID = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            try
            {
                bool isActive = clsUser.ToggleUserActive(AccountID, id, ActingUserID);
                return Ok(new { id, isActive });
            }
            catch (SqlException ex) when (ex.Number == 50051)
            {
                return NotFound(ex.Message);
            }
            catch (SqlException ex) when (ex.Number == 50053 || ex.Number == 50054)
            {
                return Conflict(ex.Message);   // yourself / last Admin
            }
            catch (Exception)
            {
                return StatusCode(500, "Could not update user.");
            }
        }


        //[HttpDelete("{id:int}", Name = "DeleteUser")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status400BadRequest)]
        //[ProducesResponseType(StatusCodes.Status404NotFound)]

        //public ActionResult DeleteUser(int id)
        //{
        //    if (id < 0) {
        //        return BadRequest("Invalid User Data");
        //    }

        //    if (clsUser.DeleteUser(id))
        //        return Ok($"User has been deleted");
        //    else
        //        return NotFound("User Not found");

        //}
    }
}

using InventoryDB_Business;
using InventoryDB_DataAccess;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Security.Claims;

namespace InventoryAPI.Controllers
{
    [Authorize(Roles = "Admin,Manager,Storekeeper")]
    [Route("api/Categories/")]
    [ApiController]
    public class CategoriesController : AppControllerBase
    {
        [HttpGet("All", Name = "GetAllCategories")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public ActionResult<IEnumerable<clsCategoryData.CategoryDTO>> GetAllCategories([FromQuery] bool OnlyActive = false)
        {
            return Ok(clsCategory.GetAllCategories(AccountID, OnlyActive));
        }

        [HttpGet("{id:int}", Name = "GetCategoryByID")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<clsCategoryData.CategoryDTO>> GetCategoryById(int id, [FromServices] IAuthorizationService authorizationService)
        {
            if (id < 1)
                return BadRequest($"Not accepted ID {id}");

            clsCategory Category = clsCategory.Find(id);
            if (Category == null)
                return NotFound($"Category with ID {id} not found.");

            var authResult = await authorizationService.AuthorizeAsync(
User,
new OwnershipResource
{
Id = Category.AccountID,
AdminCheack = false,
Type = OwnershipType.Account
},
"UserOrAccountOwner"
);

            if (!authResult.Succeeded)
                return Forbid();

            return Ok(Category.DTO);
        }

        [HttpPost(Name = "AddCategory")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public ActionResult<clsCategoryData.CategoryDTO> AddCategory(clsCategoryData.CategoryDTO newCategoryDTO)
        {
            if (newCategoryDTO == null || string.IsNullOrWhiteSpace(newCategoryDTO.Name))
                return BadRequest("Invalid Category Data");

            if (clsCategory.isCategoryExist(AccountID, newCategoryDTO.Name))
                return Conflict("Category already exists.");

            clsCategory Category = new clsCategory(newCategoryDTO);
            Category.AccountID = AccountID;
            if (!Category.Save())
                return BadRequest("Failed to save the category.");

            newCategoryDTO.CategoryID = Category.CategoryID;
            return CreatedAtRoute("GetCategoryByID", new { id = newCategoryDTO.CategoryID }, newCategoryDTO);
        }

        [HttpPut("{id:int}", Name = "UpdateCategory")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<ActionResult<clsCategoryData.CategoryDTO>> UpdateCategory(int id, clsCategoryData.CategoryDTO updatedCategory, [FromServices] IAuthorizationService authorizationService)
        {
            if (id < 1 || updatedCategory == null || string.IsNullOrWhiteSpace(updatedCategory.Name))
                return BadRequest("Invalid Category Data.");

            clsCategory Category = clsCategory.Find(id);
            if (Category == null)
                return NotFound("Category Not Found");
            var authResult = await authorizationService.AuthorizeAsync(
     User,
     new OwnershipResource
     {
         Id = Category.AccountID,
         AdminCheack = false,
         Type = OwnershipType.Account
     },
     "UserOrAccountOwner"
 );

            if (!authResult.Succeeded)
                return Forbid();

            if (!string.Equals(Category.Name, updatedCategory.Name, StringComparison.OrdinalIgnoreCase)
                && clsCategory.isCategoryExist(Category.AccountID, updatedCategory.Name))
                return Conflict("Category already exists.");

            Category.Name = updatedCategory.Name;

            if (!Category.Save())
                return BadRequest("Failed to update the category.");

            return Ok(Category.DTO);
        }

        //[HttpDelete("{AccountID:int}/{id:int}", Name = "DeleteCategory")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status400BadRequest)]
        //[ProducesResponseType(StatusCodes.Status403Forbidden)]
        //[ProducesResponseType(StatusCodes.Status404NotFound)]
        //[ProducesResponseType(StatusCodes.Status409Conflict)]
        //public ActionResult DeleteCategory(int AccountID, int id)
        //{
        //    if (id < 1)
        //        return BadRequest("Invalid Category Data");
        //    try
        //    {
        //        if (clsCategory.DeleteCategory(AccountID, id))
        //            return Ok("Category has been deleted");
        //    }
        //    catch (SqlException ex) when (ex.Number == 50031)
        //    {
        //        return NotFound(ex.Message);   // "Category not found."
        //    }
        //    catch (SqlException ex) when (ex.Number == 50032)
        //    {
        //        return Conflict(ex.Message);   // "Cannot delete this category because it still has products."
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not delete category");
        //    }

        //    return BadRequest("Could not delete category");
        //}
        [Authorize(Roles = "Admin,Manager,Storekeeper")]
        [HttpPatch("{id:int}/ToggleActive", Name = "ToggleCategoryActive")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public ActionResult ToggleCategoryActive(int id)
        {
            if (id < 1)
                return BadRequest("Invalid Category data.");

            int AccountID = int.Parse(User.FindFirstValue("AccountID")!);

            try
            {
                bool isActive = clsCategory.ToggleCategoryActive(AccountID, id);
                return Ok(new { id, isActive });
            }
            catch (SqlException ex) when (ex.Number == 50081)
            {
                return NotFound(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Could not update Category.");
            }
        }
    }
}
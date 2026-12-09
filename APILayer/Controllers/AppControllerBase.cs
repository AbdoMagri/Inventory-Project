using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace InventoryAPI.Controllers
{
    public abstract class AppControllerBase : ControllerBase
    {
        protected int AccountID => int.Parse(User.FindFirstValue("AccountID")!);
        protected int UserID => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    }
}

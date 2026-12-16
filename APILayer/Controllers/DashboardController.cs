using InventoryDB_Business;
using InventoryDB_DataAccess;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using StackExchange.Redis;
using System.Security.Claims;
using static InventoryDB_Business.clsPermissions;

namespace InventoryAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]   // every endpoint needs a valid token
    public class DashboardController : AppControllerBase
    {
        // Identity always comes from the token, never from the request

        //private bool SeesWholeAccount => User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Manager);

        //// Admin/Manager: whole account (null). Everyone else: only their own sales.
        //private int? SalesFilter => SeesWholeAccount ? (int?)null : UserID;

        //// Removes columns a role must not see (hiding them in React is not enough)
        //private static List<Dictionary<string, object?>> Strip(
        //    List<Dictionary<string, object?>> rows, params string[] keys)
        //{
        //    foreach (var row in rows)
        //        foreach (var key in row.Keys
        //                     .Where(k => keys.Contains(k, StringComparer.OrdinalIgnoreCase))
        //                     .ToList())
        //            row.Remove(key);

        //    return rows;
        //}

        //// All roles. What they get depends on the role:
        ////   Admin/Manager -> everything
        ////   Cashier       -> own sales only, no profit or stock value
        ////   Storekeeper   -> stock numbers only, no sales
        //[HttpGet("Summary", Name = "GetDashboardSummary")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status401Unauthorized)]
        //public ActionResult<List<Dictionary<string, object?>>> GetSummary()
        //{
        //    try
        //    {
        //        var rows = clsDashboard.GetSummary(AccountID, SalesFilter);

        //        if (User.IsInRole(Roles.Storekeeper))
        //            Strip(rows, "TodaySales", "TodayProfit", "MonthSales", "MonthProfit", "StockValue");
        //        else if (!SeesWholeAccount)   // Cashier
        //            Strip(rows, "TodayProfit", "MonthProfit", "StockValue");

        //        return Ok(rows);
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not load the dashboard.");
        //    }
        //}

        //// Admin, Manager, Cashier (Cashier sees own sales, without profit)
        //[Authorize(Roles = Roles.SellersAll)]
        //[HttpGet("SalesByDay", Name = "GetDashboardSalesByDay")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status403Forbidden)]
        //public ActionResult<List<Dictionary<string, object?>>> GetSalesByDay([FromQuery] int days = 7)
        //{
        //    days = Math.Clamp(days, 1, 90);

        //    try
        //    {
        //        var rows = clsDashboard.GetSalesByDay(AccountID, SalesFilter, days);

        //        if (!SeesWholeAccount)
        //            Strip(rows, "Profit");

        //        return Ok(rows);
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not load sales by day.");
        //    }
        //}

        //// Admin, Manager, Cashier (Cashier sees own sales, without profit)
        //[Authorize(Roles = Roles.SellersAll)]
        //[HttpGet("TopProducts", Name = "GetDashboardTopProducts")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status403Forbidden)]
        //public ActionResult<List<Dictionary<string, object?>>> GetTopProducts(
        //    [FromQuery] int days = 30, [FromQuery] int top = 5)
        //{
        //    days = Math.Clamp(days, 1, 365);
        //    top = Math.Clamp(top, 1, 50);

        //    try
        //    {
        //        var rows = clsDashboard.GetTopProducts(AccountID, SalesFilter, days, top);

        //        if (!SeesWholeAccount)
        //            Strip(rows, "Profit");

        //        return Ok(rows);
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not load top products.");
        //    }
        //}

        //// Admin, Manager, Cashier (Cashier sees only their own sales)
        //[Authorize(Roles = Roles.SellersAll)]
        //[HttpGet("RecentSales", Name = "GetDashboardRecentSales")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status403Forbidden)]
        //public ActionResult<List<Dictionary<string, object?>>> GetRecentSales([FromQuery] int top = 10)
        //{
        //    top = Math.Clamp(top, 1, 50);

        //    try
        //    {
        //        return Ok(clsDashboard.GetRecentSales(AccountID, SalesFilter, top));
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not load recent sales.");
        //    }
        //}

        //// Admin, Manager, Storekeeper (stock people)
        //[Authorize(Roles = Roles.StockManagers)]
        //[HttpGet("LowStock", Name = "GetDashboardLowStock")]
        //[ProducesResponseType(StatusCodes.Status200OK)]
        //[ProducesResponseType(StatusCodes.Status403Forbidden)]
        //public ActionResult<List<clsProductData.LowStockProductDTO>> GetLowStock()
        //{
        //    try
        //    {
        //        return Ok(clsDashboard.GetLowStockProducts(AccountID));
        //    }
        //    catch (Exception)
        //    {
        //        return StatusCode(500, "Could not load low stock products.");
        //    }
        //}
        [HttpGet]
        [EnableRateLimiting("DashboardLimiter")]
        public IActionResult Get()
        {
            clsUser user = clsUser.FindByUserID(UserID);

            int? scope = HasPermission(user.RoleID,enPermission.ViewAllSales) ? null : UserID;
            bool showCost = HasPermission(user.RoleID, enPermission.ViewCostAndProfit);

            var summary = clsDashboard.GetSummary(AccountID, scope);
            var salesByDay = clsDashboard.GetSalesByDay(AccountID, scope, 7);
            var topProducts = clsDashboard.GetTopProducts(AccountID, scope, 30, 5);
            var recentSales = clsDashboard.GetRecentSales(AccountID, scope, 10);

            if (!showCost)
            {
                summary.TodayProfit = null;
                summary.MonthProfit = null;
                summary.StockValue = null;
                salesByDay.ForEach(d => d.Profit = null);
                topProducts.ForEach(t => t.Profit = null);
            }

            return Ok(new { summary, salesByDay, topProducts, recentSales });
        }
    }
}
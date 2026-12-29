namespace InventoryDB_DataAccess
{
    static class clsDataAccessSettings
    {
        public static string ConnectionString = "Server=.;Database=InventoryDB;User Id=sa;Password=sa123456;TrustServerCertificate=True;";
    //Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
    //?? throw new InvalidOperationException(
    //    "Database connection string is not configured.");
    }
}

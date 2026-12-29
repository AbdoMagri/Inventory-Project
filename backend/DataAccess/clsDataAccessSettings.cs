namespace InventoryDB_DataAccess
{
    static class clsDataAccessSettings
    {
        public static string ConnectionString = 
    Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
    ?? throw new InvalidOperationException(
        "Database connection string is not configured.");
    }
}

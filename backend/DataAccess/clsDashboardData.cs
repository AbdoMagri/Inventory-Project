using System;
using System.Data;
using Microsoft.Data.SqlClient;

namespace InventoryDB_DataAccess
{
    public class clsDashboardData
    {

        public class DashboardSummaryDTO
        {
            public decimal TodaySales { get; set; }
            public decimal? TodayProfit { get; set; }

            public decimal MonthSales { get; set; }
            public decimal? MonthProfit { get; set; }

            public int ProductsCount { get; set; }
            public int LowStockCount { get; set; }
            public int OutOfStock { get; set; }

            public decimal? StockValue { get; set; }
        }

        public class SalesByDayDTO
        {
            public DateTime Date { get; set; }
            public decimal Sales { get; set; }
            public decimal? Profit { get; set; }
        }

        public class TopProductDTO
        {
            public int ProductID { get; set; }
            public string ProductName { get; set; }
            public int QuantitySold { get; set; }
            public decimal? Revenue { get; set; }
            public decimal? Profit { get; set; }
        }
        private static List<Dictionary<string, object?>> _Execute(
            string ProcName, int AccountID, int? UserID, int? Days, int? Top)
        {
            List<Dictionary<string, object?>> results =
                new List<Dictionary<string, object?>>();

            using (SqlConnection connection =
                new SqlConnection(clsDataAccessSettings.ConnectionString))
            using (SqlCommand command = new SqlCommand(ProcName, connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.AddWithValue("@AccountID", AccountID);
                command.Parameters.AddWithValue("@UserID",
                    (object?)UserID ?? DBNull.Value);

                if (Days.HasValue)
                    command.Parameters.AddWithValue("@Days", Days.Value);

                if (Top.HasValue)
                    command.Parameters.AddWithValue("@Top", Top.Value);

                connection.Open();

                using (SqlDataReader reader = command.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        Dictionary<string, object?> row =
                            new Dictionary<string, object?>();

                        for (int i = 0; i < reader.FieldCount; i++)
                        {
                            row[reader.GetName(i)] =
                                reader.IsDBNull(i) ? null : reader.GetValue(i);
                        }

                        results.Add(row);
                    }
                }
            }

            return results;
        }

        public static DashboardSummaryDTO GetSummary(int accountID, int? userID)
        {
            var summary = new DashboardSummaryDTO();

            using (SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString))
            using (SqlCommand command = new SqlCommand("sp_Dashboard_Summary", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.AddWithValue("@AccountID", accountID);
                command.Parameters.AddWithValue(
                    "@UserID",
                    (object?)userID ?? DBNull.Value
                );

                connection.Open();

                using (SqlDataReader reader = command.ExecuteReader())
                {
                    if (reader.Read())
                    {
                        summary.TodaySales = Convert.ToDecimal(reader["TodaySales"]);
                        summary.TodayProfit = Convert.ToDecimal(reader["TodayProfit"]);

                        summary.MonthSales = Convert.ToDecimal(reader["MonthSales"]);
                        summary.MonthProfit = Convert.ToDecimal(reader["MonthProfit"]);

                        summary.ProductsCount = Convert.ToInt32(reader["ProductsCount"]);
                        summary.LowStockCount = Convert.ToInt32(reader["LowStockCount"]);
                        summary.OutOfStock = Convert.ToInt32(reader["OutOfStock"]);

                        summary.StockValue = Convert.ToDecimal(reader["StockValue"]);
                    }
                }
            }

            return summary;
        }

        public static List<SalesByDayDTO> GetSalesByDay(
    int AccountID, int? UserID, int Days)
        {
            var result = new List<SalesByDayDTO>();

            using (SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString))
            using (SqlCommand command = new SqlCommand("sp_Dashboard_SalesByDay", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.AddWithValue("@AccountID", AccountID);
                command.Parameters.AddWithValue("@UserID", (object?)UserID ?? DBNull.Value);
                command.Parameters.AddWithValue("@Days", Days);

                connection.Open();

                using (SqlDataReader reader = command.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        result.Add(new SalesByDayDTO
                        {
                            Date = Convert.ToDateTime(reader["SaleDay"]),
                            Sales = Convert.ToDecimal(reader["TotalSales"]),
                            Profit = reader["Profit"] == DBNull.Value
                                ? null
                                : Convert.ToDecimal(reader["Profit"])
                        });
                    }
                }
            }

            return result;
        }

        public static List<TopProductDTO> GetTopProducts(
    int AccountID, int? UserID, int Days, int Top)
        {
            var result = new List<TopProductDTO>();

            using (SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString))
            using (SqlCommand command = new SqlCommand("sp_Dashboard_TopProducts", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.AddWithValue("@AccountID", AccountID);
                command.Parameters.AddWithValue("@UserID", (object?)UserID ?? DBNull.Value);
                command.Parameters.AddWithValue("@Days", Days);
                command.Parameters.AddWithValue("@Top", Top);

                connection.Open();

                using (SqlDataReader reader = command.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        result.Add(new TopProductDTO
                        {
                            ProductID = Convert.ToInt32(reader["ProductID"]),
                            ProductName = reader["Name"].ToString()!,
                            QuantitySold = Convert.ToInt32(reader["QtySold"]),
                            Revenue = reader["Revenue"] == DBNull.Value
                                ? null
                                : Convert.ToDecimal(reader["Profit"]),
                            Profit = reader["Profit"] == DBNull.Value
                                ? null
                                : Convert.ToDecimal(reader["Profit"])
                        });
                    }
                }
            }

            return result;
        }

        public static List<Dictionary<string, object?>> GetRecentSales(
            int AccountID, int? UserID, int Top)
        {
            return _Execute(
                "sp_Dashboard_RecentSales", AccountID, UserID, null, Top);
        }
    }
}
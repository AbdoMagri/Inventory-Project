using System;
using System.Data;
using Microsoft.Data.SqlClient;

namespace InventoryDB_DataAccess
{
    public class clsCustomerData
    {
        public class CustomerDTO
        {
            public CustomerDTO(int customerID, int accountID, string name, string phone , bool isActive)
            {
                CustomerID = customerID; AccountID = accountID; Name = name; Phone = phone; IsActive = isActive;
            }
            public int CustomerID { get; set; }
            public int AccountID { get; set; }
            public string Name { get; set; }
            public string Phone { get; set; }
            public bool IsActive { set; get; }
        }
        public static bool GetCustomerInfoByID(int CustomerID, ref int AccountID, ref string Name, ref string Phone, ref bool IsActive)
        {
            bool isFound = false;
            SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString);
            string query = "SELECT * FROM Customers WHERE CustomerID = @CustomerID";
            SqlCommand command = new SqlCommand(query, connection);
            command.Parameters.AddWithValue("@CustomerID", CustomerID);
            try
            {
                connection.Open();
                SqlDataReader reader = command.ExecuteReader();
                if (reader.Read())
                {
                    isFound = true;
                    AccountID = (int)reader["AccountID"];
                    Name = (string)reader["Name"];
                    Phone = reader["Phone"] != DBNull.Value ? (string)reader["Phone"] : ""; 
                    IsActive = (bool)reader["IsActive"];
                }
                reader.Close();
            }
            catch (Exception){ isFound = false; }
            finally { connection.Close(); }
            return isFound;
        }

        public static int AddNewCustomer(int AccountID, string Name, string Phone, bool IsActive)
        {
            int CustomerID = -1;
            IsActive = true;
            SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString);
            string query = @"INSERT INTO Customers (AccountID, Name, Phone, IsActive) VALUES (@AccountID, @Name, @Phone, @IsActive);
                             SELECT SCOPE_IDENTITY();";
            SqlCommand command = new SqlCommand(query, connection);
            command.Parameters.AddWithValue("@AccountID", AccountID);
            command.Parameters.AddWithValue("@Name", Name);
            command.Parameters.AddWithValue("@IsActive", IsActive);
            if (!string.IsNullOrEmpty(Phone))
                command.Parameters.AddWithValue("@Phone", Phone);
            else
                command.Parameters.AddWithValue("@Phone", DBNull.Value);
            try
            {
                connection.Open();
                object result = command.ExecuteScalar();
                if (result != null && int.TryParse(result.ToString(), out int insertedID))
                    CustomerID = insertedID;
            }
            catch (Exception){ throw;}
            finally { connection.Close(); }
            return CustomerID;
        }

        public static bool UpdateCustomer(int CustomerID, string Name, string Phone)
        {
            int rowsAffected = 0;
            SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString);
            string query = "UPDATE Customers SET Name = @Name, Phone = @Phone WHERE CustomerID = @CustomerID";
            SqlCommand command = new SqlCommand(query, connection);
            command.Parameters.AddWithValue("@CustomerID", CustomerID);
            command.Parameters.AddWithValue("@Name", Name);
            if (!string.IsNullOrEmpty(Phone))
                command.Parameters.AddWithValue("@Phone", Phone);
            else
                command.Parameters.AddWithValue("@Phone", DBNull.Value);
            try
            {
                connection.Open();
                rowsAffected = command.ExecuteNonQuery();
            }
            catch (Exception){ return false; }
            finally { connection.Close(); }
            return (rowsAffected > 0);
        }

        public static List<CustomerDTO> GetAllCustomers(int AccountID, bool OnlyActive = false)
        {
            List<CustomerDTO> customers = new List<CustomerDTO>();

            SqlConnection connection = new SqlConnection(
                clsDataAccessSettings.ConnectionString);

            string query = @"SELECT CustomerID, Name, Phone, IsActive
                     FROM Customers
                     WHERE AccountID = @AccountID AND (@OnlyActive = 0 OR IsActive = 1)";

            SqlCommand command = new SqlCommand(query, connection);
            command.Parameters.AddWithValue("@AccountID", AccountID);
            command.Parameters.AddWithValue("@OnlyActive", OnlyActive);

            try
            {
                connection.Open();

                SqlDataReader reader = command.ExecuteReader();

                while (reader.Read())
                {
                    customers.Add(new CustomerDTO(
                        (int)reader["CustomerID"],
                        AccountID,
                        reader["Name"]?.ToString() ?? string.Empty,
                        reader["Phone"] == DBNull.Value
                            ? null
                            : reader["Phone"].ToString(),
                        (bool)reader["IsActive"]
                    ));
                }

                reader.Close();
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                connection.Close();
            }

            return customers;
        }

        //public static bool DeleteCustomer(int CustomerID)
        //{
        //    int rowsAffected = 0;
        //    SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString);
        //    string query = "DELETE Customers WHERE CustomerID = @CustomerID";
        //    SqlCommand command = new SqlCommand(query, connection);
        //    command.Parameters.AddWithValue("@CustomerID", CustomerID);
        //    try
        //    {
        //        connection.Open();
        //        rowsAffected = command.ExecuteNonQuery();
        //    }
        //    catch (Exception){ throw;}
        //    finally { connection.Close(); }
        //    return (rowsAffected > 0);
        //}

        public static bool IsCustomerExist(int CustomerID)
        {
            bool isFound = false;
            SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString);
            string query = "SELECT Found=1 FROM Customers WHERE CustomerID = @CustomerID";
            SqlCommand command = new SqlCommand(query, connection);
            command.Parameters.AddWithValue("@CustomerID", CustomerID);
            try
            {
                connection.Open();
                SqlDataReader reader = command.ExecuteReader();
                isFound = reader.HasRows;
                reader.Close();
            }
            catch (Exception){ isFound = false; }
            finally { connection.Close(); }
            return isFound;
        }
        // Returns the NEW state: true = now active
        public static bool ToggleCustomerActive(int AccountID, int CustomerID)
        {
            using (SqlConnection connection = new SqlConnection(clsDataAccessSettings.ConnectionString))
            using (SqlCommand command = new SqlCommand("sp_ToggleCustomerActive", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.AddWithValue("@AccountID", AccountID);
                command.Parameters.AddWithValue("@CustomerID", CustomerID);

                connection.Open();
                return (bool)command.ExecuteScalar();
            }
        }
    }
}
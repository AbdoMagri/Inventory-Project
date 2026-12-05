using System;
using System.Data;
using InventoryDB_DataAccess;

namespace InventoryDB_Business
{
    public class clsCustomer
    {
        public enum enMode { AddNew = 0, Update = 1 };
        public enMode Mode = enMode.AddNew;

        public clsCustomerData.CustomerDTO DTO
        {
            get { return new clsCustomerData.CustomerDTO(this.CustomerID,this.AccountID , this.Name, this.Phone, this.IsActive); }
        }
        public int CustomerID { set; get; }
        public int AccountID { set; get; }
        public string Name { set; get; }
        public string Phone { set; get; }
        public bool IsActive { set; get; }

        public clsCustomer()
        {
            this.CustomerID = -1;
            this.Name = "";
            this.Phone = "";
            Mode = enMode.AddNew;
        }

        public clsCustomer(clsCustomerData.CustomerDTO DTO)
        {
            this.CustomerID = DTO.CustomerID;
            this.AccountID = DTO.AccountID;
            this.Name = DTO.Name;
            this.Phone = DTO.Phone;
            Mode = enMode.Update;
        }
        private clsCustomer(int CustomerID, int AccountID, string Name, string Phone, bool IsActive)
        {
            this.CustomerID = CustomerID;
            this.AccountID = AccountID;
            this.Name = Name;
            this.Phone = Phone;
            this.IsActive = IsActive;
            Mode = enMode.Update;
        }

        private bool _AddNewCustomer()
        {
            this.CustomerID = clsCustomerData.AddNewCustomer(this.AccountID, this.Name, this.Phone, this.IsActive);
            return (this.CustomerID != -1);
        }

        private bool _UpdateCustomer()
        {
            return clsCustomerData.UpdateCustomer(this.CustomerID, this.Name, this.Phone);
        }

        public static clsCustomer Find(int CustomerID)
        {
            int AccountID = -1;
            string Name = "", Phone = "";
            bool IsActive = false;

            if (clsCustomerData.GetCustomerInfoByID(CustomerID, ref AccountID, ref Name, ref Phone, ref IsActive))
                return new clsCustomer(CustomerID, AccountID, Name, Phone, IsActive);
            else
                return null;
        }

        public bool Save()
        {
            switch (Mode)
            {
                case enMode.AddNew:
                    if (_AddNewCustomer())
                    {
                        Mode = enMode.Update;
                        return true;
                    }
                    else
                        return false;

                case enMode.Update:
                    return _UpdateCustomer();
            }
            return false;
        }

        public static List<clsCustomerData.CustomerDTO> GetAllCustomers(int AccountID, bool OnlyActive = false)
        {
            return clsCustomerData.GetAllCustomers(AccountID, OnlyActive);
        }

        //public static bool DeleteCustomer(int CustomerID)
        //{
        //    return clsCustomerData.DeleteCustomer(CustomerID);
        //}

        public static bool isCustomerExist(int CustomerID)
        {
            return clsCustomerData.IsCustomerExist(CustomerID);
        }
        public static bool ToggleCustomerActive(int AccountID, int CustomerID)
        {
            return clsCustomerData.ToggleCustomerActive(AccountID, CustomerID);
        }
    }
}
using System;
using System.Data;
using InventoryDB_DataAccess;

namespace InventoryDB_Business
{
    public class clsCategory
    {
        public enum enMode { AddNew = 0, Update = 1 };
        public enMode Mode = enMode.AddNew;

        public clsCategoryData.CategoryDTO DTO
        {
            get { return new clsCategoryData.CategoryDTO(this.CategoryID, this.Name, this.IsActive); }
        }
        public int CategoryID { set; get; }
        public int AccountID { set; get; }
        public string Name { set; get; }
        public bool IsActive { set; get; }


        public clsCategory()
        {
            this.CategoryID = -1;
            this.Name = "";
            Mode = enMode.AddNew;
        }

        public clsCategory(clsCategoryData.CategoryDTO DTO)
        {
            this.CategoryID = DTO.CategoryID;
            
            this.Name = DTO.Name;
            Mode = enMode.Update;
        }
        private clsCategory(int CategoryID, int AccountID, string Name, bool isActive)
        {
            this.CategoryID = CategoryID;
            this.AccountID = AccountID;
            this.Name = Name;
            Mode = enMode.Update;
            IsActive = isActive;
        }

        private bool _AddNewCategory()
        {
            this.CategoryID = clsCategoryData.AddNewCategory(this.AccountID, this.Name);
            return (this.CategoryID != -1);
        }

        private bool _UpdateCategory()
        {
            return clsCategoryData.UpdateCategory(this.CategoryID, this.Name);
        }

        public static clsCategory Find(int CategoryID)
        {
            int AccountID = -1;
            string Name = "";
            bool IsActive = false;

            if (clsCategoryData.GetCategoryInfoByID(CategoryID, ref AccountID, ref Name, ref IsActive))
                return new clsCategory(CategoryID, AccountID, Name, IsActive);
            else
                return null;
        }
        public static clsCategory Find(string Name)
        {
            int AccountID = -1;
            int CategoryID = -1;
            bool IsActive = false;

            if (clsCategoryData.GetCategoryInfoByName(Name, ref AccountID, ref CategoryID, ref IsActive))
                return new clsCategory(CategoryID, AccountID, Name, IsActive);
            else
                return null;
        }

        public bool Save()
        {
            switch (Mode)
            {
                case enMode.AddNew:
                    if (_AddNewCategory())
                    {
                        Mode = enMode.Update;
                        return true;
                    }
                    else
                        return false;

                case enMode.Update:
                    return _UpdateCategory();
            }
            return false;
        }

        public static List<clsCategoryData.CategoryDTO> GetAllCategories(int AccountID, bool OnlyActive = false)
        {
            return clsCategoryData.GetAllCategories(AccountID, OnlyActive);
        }

        public static bool DeleteCategory(int AccountID, int CategoryID)
        {
            return clsCategoryData.DeleteCategory(AccountID, CategoryID);
        }

        public static bool isCategoryExist(int AccountID, string Name)
        {
            return clsCategoryData.IsCategoryExist(AccountID, Name);
        }
        public static bool ToggleCategoryActive(int AccountID, int CategoryID)
        {
            return clsCategoryData.ToggleCategoryActive(AccountID, CategoryID);
        }
    }
}
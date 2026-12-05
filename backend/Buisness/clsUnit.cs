using System;
using System.Data;
using InventoryDB_DataAccess;

namespace InventoryDB_Business
{
    public class clsUnit
    {
        public enum enMode { AddNew = 0, Update = 1 };
        public enMode Mode = enMode.AddNew;

        public clsUnitData.UnitDTO DTO
        {
            get { return new clsUnitData.UnitDTO(this.UnitID, this.Name, this.IsActive); }
        }
        public int UnitID { set; get; }
        public string Name { set; get; }
        public bool IsActive { set; get; }

        public clsUnit()
        {
            this.UnitID = -1;
            this.Name = "";
            Mode = enMode.AddNew;
        }
        public clsUnit(clsUnitData.UnitDTO DTO)
        {
            this.UnitID = DTO.UnitID;
            this.Name = DTO.Name;
            this.IsActive = DTO.IsActive;
            Mode = enMode.AddNew;
        }
        private clsUnit(int UnitID, string Name, bool IsActive)
        {
            this.UnitID = UnitID;
            this.Name = Name;
            this.IsActive = IsActive;
            Mode = enMode.Update;
        }

        private bool _AddNewUnit()
        {
            this.UnitID = clsUnitData.AddNewUnit(this.Name);
            return (this.UnitID != -1);
        }

        private bool _UpdateUnit()
        {
            return clsUnitData.UpdateUnit(this.UnitID, this.Name);
        }

        public static clsUnit Find(int UnitID)
        {
            string Name = "";
            bool IsActive = false;

            if (clsUnitData.GetUnitInfoByID(UnitID, ref Name, ref IsActive))
                return new clsUnit(UnitID, Name, IsActive);
            else
                return null;
        }
        public static clsUnit Find(string Name)
        {
            int UnitID = -1;
            bool IsActive = false;

            if (clsUnitData.GetUnitInfoByName(Name, ref UnitID , ref IsActive))
                return new clsUnit(UnitID, Name, IsActive);
            else
                return null;
        }

        public bool Save()
        {
            switch (Mode)
            {
                case enMode.AddNew:
                    if (_AddNewUnit())
                    {
                        Mode = enMode.Update;
                        return true;
                    }
                    else
                        return false;

                case enMode.Update:
                    return _UpdateUnit();
            }
            return false;
        }

        public static List<clsUnitData.UnitDTO> GetAllUnits(int AccountID, bool OnlyActive = false)
        {
            return clsUnitData.GetAllUnits(AccountID, OnlyActive);
        }

        //public static bool DeleteUnit(int UnitID)
        //{
        //    return clsUnitData.DeleteUnit(UnitID);
        //}

        public static bool isUnitExist(int UnitID)
        {
            return clsUnitData.IsUnitExist(UnitID);
        }
        public static bool isNameUnitExist(string Name)
        {
            return clsUnitData.isNameUnitExist(Name);
        }
        public static bool ToggleUnitActive(int AccountID, int UnitID)
        {
            return clsUnitData.ToggleUnitActive(AccountID, UnitID);
        }

    }
}
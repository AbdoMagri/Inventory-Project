namespace InventoryAPI.DTOs.Auth
{
    public class RegisterRequest
    {
        public string AccountName { get; set; }
        public string UserName { get; set; }
        public string Password { get; set; }
        public string? AccountImagePath { get; set; }
    }

}

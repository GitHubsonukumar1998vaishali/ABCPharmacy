using System.Text.Json;
using ABCPharmacy.API.Interfaces;
using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Services
{
    public class SaleService : ISaleService
    {
        private readonly string _filePath;
        private readonly JsonSerializerOptions _jsonOptions = new() { PropertyNameCaseInsensitive = true, WriteIndented = true };

        public SaleService(IWebHostEnvironment env)
        {
            _filePath = Path.Combine(env.ContentRootPath, "Data", "sales.json");
        }

        public List<Sale> GetAll()
        {
            var json = File.ReadAllText(_filePath);
            return JsonSerializer.Deserialize<List<Sale>>(json, _jsonOptions) ?? new List<Sale>();
        }

        public Sale Add(Sale sale)
        {
            var sales = GetAll();
            sale.Id = Guid.NewGuid();
            sale.SaleDate = DateTime.Now;
            sales.Add(sale);
            File.WriteAllText(_filePath, JsonSerializer.Serialize(sales, _jsonOptions));
            return sale;
        }
    }
}

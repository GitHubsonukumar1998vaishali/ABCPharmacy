using System.Text.Json;
using ABCPharmacy.API.Interfaces;
using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Services
{
    public class MedicineService : IMedicineService
    {
        private readonly string _filePath;
        private readonly JsonSerializerOptions _jsonOptions = new() { PropertyNameCaseInsensitive = true, WriteIndented = true };

        public MedicineService(IWebHostEnvironment env)
        {
            _filePath = Path.Combine(env.ContentRootPath, "Data", "medicines.json");
        }

        public List<Medicine> GetAll(string? search = null)
        {
            var medicines = ReadFromFile();
            if (!string.IsNullOrWhiteSpace(search))
                medicines = medicines.Where(m => m.FullName.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
            return medicines;
        }

        public Medicine? GetById(Guid id) => ReadFromFile().FirstOrDefault(m => m.Id == id);

        public Medicine Add(Medicine medicine)
        {
            var medicines = ReadFromFile();
            medicine.Id = Guid.NewGuid();
            medicines.Add(medicine);
            WriteToFile(medicines);
            return medicine;
        }

        public Medicine? Update(Medicine updated)
        {
            var medicines = ReadFromFile();
            var index = medicines.FindIndex(m => m.Id == updated.Id);
            if (index == -1) return null;
            medicines[index] = updated;
            WriteToFile(medicines);
            return updated;
        }

        public bool Delete(Guid id)
        {
            var medicines = ReadFromFile();
            var medicine = medicines.FirstOrDefault(m => m.Id == id);
            if (medicine == null) return false;
            medicines.Remove(medicine);
            WriteToFile(medicines);
            return true;
        }

        private List<Medicine> ReadFromFile()
        {
            var json = File.ReadAllText(_filePath);
            return JsonSerializer.Deserialize<List<Medicine>>(json, _jsonOptions) ?? new List<Medicine>();
        }

        private void WriteToFile(List<Medicine> medicines) =>
            File.WriteAllText(_filePath, JsonSerializer.Serialize(medicines, _jsonOptions));
    }
}

using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Interfaces
{
    public interface IMedicineService
    {
        List<Medicine> GetAll(string? search = null);
        Medicine? GetById(Guid id);
        Medicine Add(Medicine medicine);
        Medicine? Update(Medicine medicine);
        bool Delete(Guid id);
    }
}

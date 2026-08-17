using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Interfaces
{
    public interface ISaleService
    {
        List<Sale> GetAll();
        Sale Add(Sale sale);
    }
}

using Microsoft.AspNetCore.Mvc;

namespace ABCPharmacy.Web.Controllers
{
    public class SaleController : Controller
    {
        public IActionResult Index() => RedirectToAction("Index", "Home");
    }
}

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ABCPharmacy.Web.Filters
{
    public class ApiBaseUrlFilter : IActionFilter
    {
        private readonly string _apiBaseUrl;

        public ApiBaseUrlFilter(string apiBaseUrl)
        {
            _apiBaseUrl = apiBaseUrl;
        }

        public void OnActionExecuting(ActionExecutingContext context)
        {
            if (context.Controller is Controller controller)
                controller.ViewBag.ApiBaseUrl = _apiBaseUrl;
        }

        public void OnActionExecuted(ActionExecutedContext context) { }
    }
}

using System.Collections;
using UnityEngine;

namespace Kolobok.World
{
    /// <summary>Кухонная печь/стол: готовит еду из урожая или базовых продуктов, кладёт порции в миску.</summary>
    public class SimpleCooker : MonoBehaviour
    {
        public Bowl bowl;
        public Inventory inventory;

        [Header("Доступные рецепты (создаются как ScriptableObject-ассеты)")]
        public Data.FoodInfo[] recipes;

        public bool IsCooking { get; private set; }
        public float Progress { get; private set; }

        Data.FoodInfo _cooking;

        /// <summary>Приготовить первую доступную еду: из запаса урожая, иначе из базовой кладовой.</summary>
        public bool Cook(Data.FoodInfo recipe = null)
        {
            if (IsCooking) return false;
            var target = recipe;
            if (target == null)
            {
                foreach (var r in recipes)
                    if (r.fromCrop == null || inventory != null && inventory.GetCrop(r.fromCrop) > 0)
                    { target = r; break; }
            }
            if (target == null) return false;

            if (target.fromCrop != null && inventory != null && !inventory.TakeCrop(target.fromCrop, 1))
                return false;

            StartCoroutine(CookRoutine(target));
            return true;
        }

        IEnumerator CookRoutine(Data.FoodInfo recipe)
        {
            IsCooking = true;
            _cooking = recipe;
            Progress = 0f;
            float t = 0f;
            while (t < recipe.cookSeconds)
            {
                t += Time.deltaTime;
                Progress = t / recipe.cookSeconds;
                yield return null;
            }
            if (bowl != null) bowl.AddPortions(2f, recipe);
            IsCooking = false;
        }
    }
}

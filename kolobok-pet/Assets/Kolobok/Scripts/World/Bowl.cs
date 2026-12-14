using UnityEngine;

namespace Kolobok.World
{
    /// <summary>Миска с едой. SimpleCooker кладёт сюда порции, питомец ест, если голоден.</summary>
    public class Bowl : MonoBehaviour
    {
        public float portions;
        public float portionSize = 0.35f;
        public Data.FoodInfo currentFood;

        public bool HasFood => portions >= 1f;

        public bool TryEatOnce(Data.FoodInfo preferred, out Data.FoodInfo eaten)
        {
            eaten = null;
            if (portions < 1f) return false;
            portions -= 1f;
            eaten = currentFood;
            UpdateVisual();
            return true;
        }

        public void AddPortions(float count, Data.FoodInfo food)
        {
            portions += count;
            if (food != null) currentFood = food;
            UpdateVisual();
        }

        void UpdateVisual()
        {
            var fill = transform.Find("Fill");
            if (fill != null) fill.gameObject.SetActive(HasFood);
        }
    }
}

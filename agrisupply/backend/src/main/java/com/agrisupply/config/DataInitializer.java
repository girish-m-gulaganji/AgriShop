package com.agrisupply.config;

import com.agrisupply.entity.Category;
import com.agrisupply.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public DataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() == 0) {
            List<Category> initialCategories = Arrays.asList(
                    createCategory("Fertilizers", "High-yield organic & inorganic fertilizers for all crop types", "eco"),
                    createCategory("Seeds", "Certified hybrid & organic seeds with high germination rate", "grass"),
                    createCategory("Pesticides", "Crop protection solutions against pests, weeds & fungal diseases", "bug_report"),
                    createCategory("Bio-Fertilizers", "Eco-friendly bio-fertilizers enriched with beneficial microorganisms", "compost"),
                    createCategory("Micronutrients", "Essential zinc, iron, calcium & boron plant nutrition supplements", "science"),
                    createCategory("Equipment", "Agricultural tools, sprayers & modern farming gear", "build")
            );

            categoryRepository.saveAll(initialCategories);
            System.out.println(">>> Initialized 6 agricultural product categories in database.");
        }
    }

    private Category createCategory(String name, String description, String iconUrl) {
        Category category = new Category();
        category.setName(name);
        category.setDescription(description);
        category.setIconUrl(iconUrl);
        return category;
    }
}

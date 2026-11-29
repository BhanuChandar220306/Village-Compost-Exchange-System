package com.village.compost.initializer;

import com.village.compost.entity.RewardItem;
import com.village.compost.entity.RewardRule;
import com.village.compost.entity.User;
import com.village.compost.enums.UserRole;
import com.village.compost.enums.UserStatus;
import com.village.compost.enums.WasteCategory;
import com.village.compost.repository.RewardItemRepository;
import com.village.compost.repository.RewardRuleRepository;
import com.village.compost.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final RewardRuleRepository rewardRuleRepository;
    private final RewardItemRepository rewardItemRepository;

    @Value("${app.admin.email:admin@villagecompost.org}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${app.admin.full-name:System Administrator}")
    private String adminFullName;

    @Value("${app.admin.phone:+91 9876543210}")
    private String adminPhone;

    @Value("${app.admin.address:Village Central Coordination Office, Sector 1}")
    private String adminAddress;

    public AdminSeeder(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JdbcTemplate jdbcTemplate,
                       RewardRuleRepository rewardRuleRepository,
                       RewardItemRepository rewardItemRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
        this.rewardRuleRepository = rewardRuleRepository;
        this.rewardItemRepository = rewardItemRepository;
    }

    @Override
    public void run(String... args) {
        try {
            jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
            jdbcTemplate.update("UPDATE compost_inventories SET version = 0 WHERE version IS NULL");
            jdbcTemplate.update("UPDATE compost_inventories SET reserved_quantity_kg = 0 WHERE reserved_quantity_kg IS NULL");
            jdbcTemplate.update("UPDATE compost_inventories SET distributed_quantity_kg = 0 WHERE distributed_quantity_kg IS NULL");
            jdbcTemplate.update("UPDATE reward_accounts SET version = 0 WHERE version IS NULL");
            jdbcTemplate.update("UPDATE reward_items SET version = 0 WHERE version IS NULL");
            logger.info("Database safety defaults synchronized successfully.");
        } catch (Exception e) {
            logger.warn("Safety sync warning: {}", e.getMessage());
        }

        seedAdmin();
        seedRewardRules();
        seedRewardItems();
    }

    private void seedAdmin() {
        List<User> existingAdmins = userRepository.findByRole(UserRole.ADMIN);
        if (existingAdmins.isEmpty()) {
            logger.info("No administrative account found in database. Initializing default admin seed...");

            User admin = new User();
            admin.setFullName(adminFullName);
            admin.setEmail(adminEmail.toLowerCase().trim());
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setPhone(adminPhone);
            admin.setAddress(adminAddress);
            admin.setRole(UserRole.ADMIN);
            admin.setStatus(UserStatus.ACTIVE);

            userRepository.save(admin);
            logger.info(">>> Initial admin account seeded successfully: email={}", adminEmail);
        } else {
            logger.info("Admin account already exists (count={}). Skipping admin seed.", existingAdmins.size());
        }
    }

    private void seedRewardRules() {
        if (rewardRuleRepository.count() == 0) {
            logger.info("Seeding initial community reward rules...");
            List<RewardRule> defaultRules = List.of(
                    new RewardRule(WasteCategory.VEGETABLE_WASTE, BigDecimal.valueOf(12.0), BigDecimal.valueOf(0.5), 500, true),
                    new RewardRule(WasteCategory.FRUIT_WASTE, BigDecimal.valueOf(10.0), BigDecimal.valueOf(0.5), 500, true),
                    new RewardRule(WasteCategory.LEFTOVER_FOOD, BigDecimal.valueOf(8.0), BigDecimal.valueOf(0.5), 400, true),
                    new RewardRule(WasteCategory.DRY_LEAVES, BigDecimal.valueOf(15.0), BigDecimal.valueOf(1.0), 600, true),
                    new RewardRule(WasteCategory.COW_DUNG, BigDecimal.valueOf(20.0), BigDecimal.valueOf(1.0), 1000, true),
                    new RewardRule(WasteCategory.CROP_RESIDUES, BigDecimal.valueOf(15.0), BigDecimal.valueOf(1.0), 800, true),
                    new RewardRule(WasteCategory.OTHER_BIODEGRADABLE, BigDecimal.valueOf(6.0), BigDecimal.valueOf(0.5), 300, true)
            );
            rewardRuleRepository.saveAll(defaultRules);
            logger.info(">>> Initialized {} default community reward rules.", defaultRules.size());
        }
    }

    private void seedRewardItems() {
        if (rewardItemRepository.count() == 0) {
            logger.info("Seeding initial community reward catalogue items...");
            List<RewardItem> defaultItems = List.of(
                    new RewardItem("Organic Vegetable Seed Starter Kit", "High-germination heirloom vegetable seeds pack including tomato, spinach, and chili.", "Seeds & Gardening", 50, 100, "https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=400&q=80", true),
                    new RewardItem("Bio-Fertilizer Enriched Packet (1 kg)", "Organic microbial bio-fertilizer to enhance soil microbiology and root growth.", "Fertilizer", 80, 80, "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80", true),
                    new RewardItem("Home Compost Bin Carbon Filter Pack", "Activated charcoal filters for kitchen compost caddies to eliminate odors.", "Home Composting", 120, 50, "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80", true),
                    new RewardItem("Ergonomic Stainless Garden Trowel", "Durable hand trowel for backyard organic gardening and soil aeration.", "Tools", 150, 40, "https://images.unsplash.com/photo-1617576683096-00fc8eecb3af?auto=format&fit=crop&w=400&q=80", true),
                    new RewardItem("Natural Neem Oil Pest Repellent (500 ml)", "Pure cold-pressed neem oil concentrate for chemical-free pest control.", "Pest Management", 200, 30, "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=400&q=80", true)
            );
            rewardItemRepository.saveAll(defaultItems);
            logger.info(">>> Initialized {} default community reward items.", defaultItems.size());
        }
    }
}

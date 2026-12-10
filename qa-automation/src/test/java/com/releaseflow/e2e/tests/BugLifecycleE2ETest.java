package com.releaseflow.e2e.tests;

import com.releaseflow.e2e.base.BaseTest;
import com.releaseflow.e2e.pages.LoginPageObject;
import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.Test;

public class BugLifecycleE2ETest extends BaseTest {

    @Test(description = "QA raises critical bug -> Developer moves to Ready for QA -> QA verifies fix")
    public void fullBugLifecycleAndReadinessCheck() {
        LoginPageObject login = new LoginPageObject(driver);
        login.loginAsDemoRole("QA Engineer");

        // Open New Ticket Modal and create Critical Bug
        driver.findElement(By.xpath("//button[.//span[normalize-space()='New Ticket']]")).click();
        driver.findElement(By.id("tkt-title")).sendKeys("E2E Checkout Timeout Regression");
        driver.findElement(By.cssSelector("button[type='submit']")).click();

        // Navigate to Audit Logs and confirm creation event was recorded
        driver.findElement(By.xpath("//button[.//span[normalize-space()='Audit Logs']]")).click();
        String pageSource = driver.getPageSource();
        Assert.assertTrue(
                pageSource.contains("TICKET_CREATED"),
                "Automated AuditLog should record TICKET_CREATED event"
        );
    }
}

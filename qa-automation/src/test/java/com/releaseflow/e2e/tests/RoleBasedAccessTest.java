package com.releaseflow.e2e.tests;

import com.releaseflow.e2e.base.BaseTest;
import com.releaseflow.e2e.pages.LoginPageObject;
import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.Test;

public class RoleBasedAccessTest extends BaseTest {

    @Test(description = "Verifies QA Engineer role does not have project deletion privileges")
    public void qaCannotDeleteProjects() {
        LoginPageObject login = new LoginPageObject(driver);
        login.loginAsDemoRole("QA Engineer");

        boolean deleteProjectButtonPresent = !driver
                .findElements(By.cssSelector("button[title='Delete project (Admin only)']"))
                .isEmpty();

        Assert.assertFalse(
                deleteProjectButtonPresent,
                "QA Engineer must never see or trigger Admin project deletion controls"
        );
    }
}
